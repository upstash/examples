mod redis;

use redis::Redis;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use worker::{
    Context, Env, Error, Fetch, Headers, Request, RequestInit, Response, Result, RouteContext,
    Router, console_error, event,
};

const CACHE_SECONDS: u32 = 300;
const RATE_LIMIT: i64 = 20;
const RATE_LIMIT_WINDOW: i64 = 60;

#[derive(Deserialize, Serialize)]
struct Repo {
    full_name: String,
    description: Option<String>,
    stargazers_count: u64,
    open_issues_count: u64,
}

#[event(fetch)]
async fn fetch(req: Request, env: Env, ctx: Context) -> Result<Response> {
    Router::with_data(ctx)
        .get("/", |_, _| Response::ok("Try /repos/upstash/redis-js"))
        .get_async("/repos/:owner/:name", |req, ctx| async move {
            get_repo(req, ctx).await.or_else(|err| {
                console_error!("{err}");
                json_error("something went wrong", 500)
            })
        })
        .run(req, env)
        .await
}

/// Returns a GitHub repository, from Redis if it was requested in the last five
/// minutes. GitHub allows 60 anonymous requests per hour, the cache absorbs the rest.
async fn get_repo(req: Request, ctx: RouteContext<Context>) -> Result<Response> {
    let (Some(owner), Some(name)) = (ctx.param("owner"), ctx.param("name")) else {
        return json_error("not found", 404);
    };
    if !is_valid_name(owner) || !is_valid_name(name) {
        return json_error("invalid repository name", 400);
    }
    let redis = Redis::from_env(&ctx.env)?;

    // Cloudflare sets this header, so clients can't pick their own address.
    let ip = req.headers().get("CF-Connecting-IP")?;
    if let Some(retry_after) = rate_limit(&redis, ip.as_deref().unwrap_or("unknown")).await? {
        let response = json_error("too many requests", 429)?;
        response
            .headers()
            .set("Retry-After", &retry_after.to_string())?;
        return Ok(response);
    }

    // GitHub names are case-insensitive, so share one cache entry.
    let key = format!("repo:{owner}/{name}").to_lowercase();
    if let Value::String(cached) = redis.command(json!(["GET", key])).await? {
        let repo: Repo = serde_json::from_str(&cached)?;
        return respond(&repo, "HIT");
    }

    let Some(repo) = fetch_repo(owner, name).await? else {
        return json_error("repository not found", 404);
    };

    // Store the result after the response is sent.
    let value = serde_json::to_string(&repo)?;
    ctx.data.wait_until(async move {
        let command = json!(["SET", key, value, "EX", CACHE_SECONDS]);
        if let Err(err) = redis.command(command).await {
            console_error!("cache write: {err}");
        }
    });
    respond(&repo, "MISS")
}

/// Fixed window rate limit. Returns the seconds to wait when the limit is reached.
async fn rate_limit(redis: &Redis, ip: &str) -> Result<Option<i64>> {
    let key = format!("ratelimit:{ip}");
    let replies = redis
        .multi(json!([
            ["INCR", key],
            // NX: only the first request starts the window
            ["EXPIRE", key, RATE_LIMIT_WINDOW, "NX"],
            ["TTL", key],
        ]))
        .await?;
    let number = |i: usize| replies.get(i).and_then(Value::as_i64).unwrap_or_default();
    Ok((number(0) > RATE_LIMIT).then(|| number(2).max(1)))
}

async fn fetch_repo(owner: &str, name: &str) -> Result<Option<Repo>> {
    let headers = Headers::new();
    headers.set("Accept", "application/vnd.github+json")?;
    // GitHub rejects requests without a User-Agent.
    headers.set("User-Agent", "rust-cloudflare-workers-redis")?;
    let mut init = RequestInit::new();
    init.with_headers(headers);

    let url = format!("https://api.github.com/repos/{owner}/{name}");
    let request = Request::new_with_init(&url, &init)?;
    let mut response = Fetch::Request(request).send().await?;
    match response.status_code() {
        200 => response.json().await.map(Some),
        404 => Ok(None),
        status => Err(Error::RustError(format!("GitHub answered with {status}"))),
    }
}

fn is_valid_name(name: &str) -> bool {
    name.len() <= 100
        && name.chars().any(|c| c.is_ascii_alphanumeric())
        && name
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || "-_.".contains(c))
}

fn respond(repo: &Repo, cache: &str) -> Result<Response> {
    let response = Response::from_json(repo)?;
    response.headers().set("X-Cache", cache)?;
    Ok(response)
}

fn json_error(message: &str, status: u16) -> Result<Response> {
    Ok(Response::from_json(&json!({ "error": message }))?.with_status(status))
}
