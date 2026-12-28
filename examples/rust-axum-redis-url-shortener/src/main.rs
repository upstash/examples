mod links;

use std::{env, error::Error, process::ExitCode, sync::Arc, time::Duration};

use axum::{
    Json, Router,
    extract::{Path, State},
    http::{HeaderMap, StatusCode, header::AUTHORIZATION},
    response::{IntoResponse, Redirect, Response},
    routing::{get, post},
};
use redis::{RedisError, aio::ConnectionManager, aio::ConnectionManagerConfig};
use serde::Deserialize;
use serde_json::json;
use subtle::ConstantTimeEq;
use tower_http::timeout::TimeoutLayer;
use url::Url;

const DAY: i64 = 24 * 60 * 60;
const MAX_TTL: i64 = 365 * DAY;

/// Axum clones the state for every request. That is cheap: all clones of the
/// connection manager share one multiplexed connection.
#[derive(Clone)]
struct AppState {
    redis: ConnectionManager,
    base_url: Arc<str>,
    create_secret: Arc<str>,
}

enum AppError {
    BadRequest(&'static str),
    Unauthorized,
    NotFound,
    Redis(RedisError),
}

impl From<RedisError> for AppError {
    fn from(err: RedisError) -> Self {
        Self::Redis(err)
    }
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, message) = match self {
            Self::BadRequest(message) => (StatusCode::BAD_REQUEST, message),
            Self::Unauthorized => (StatusCode::UNAUTHORIZED, "unauthorized"),
            Self::NotFound => (StatusCode::NOT_FOUND, "link not found or expired"),
            Self::Redis(err) => {
                eprintln!("redis: {err}");
                (StatusCode::INTERNAL_SERVER_ERROR, "something went wrong")
            }
        };
        (status, Json(json!({ "error": message }))).into_response()
    }
}

/// Without this check anyone could use your domain to hide any link behind it.
fn authorize(state: &AppState, headers: &HeaderMap) -> Result<(), AppError> {
    let token = headers
        .get(AUTHORIZATION)
        .and_then(|value| value.to_str().ok())
        .and_then(|value| value.strip_prefix("Bearer "))
        .unwrap_or_default();
    if token
        .as_bytes()
        .ct_eq(state.create_secret.as_bytes())
        .into()
    {
        Ok(())
    } else {
        Err(AppError::Unauthorized)
    }
}

#[derive(Deserialize)]
struct CreateLink {
    url: String,
    /// Lifetime of the link in seconds
    ttl: Option<i64>,
}

async fn create_link(
    State(mut state): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<CreateLink>,
) -> Result<impl IntoResponse, AppError> {
    authorize(&state, &headers)?;

    let url = Url::parse(&body.url)
        .ok()
        .filter(|url| matches!(url.scheme(), "http" | "https") && url.as_str().len() <= 2048)
        .ok_or(AppError::BadRequest(
            "url must be an http or https URL of up to 2048 characters",
        ))?;
    let ttl = body.ttl.unwrap_or(30 * DAY);
    if !(60..=MAX_TTL).contains(&ttl) {
        return Err(AppError::BadRequest(
            "ttl must be between one minute and one year, in seconds",
        ));
    }

    let code = links::create(&mut state.redis, url.as_str(), ttl).await?;
    let short_url = format!("{}/{code}", state.base_url);
    Ok((
        StatusCode::CREATED,
        Json(json!({ "code": code, "shortUrl": short_url, "expiresIn": ttl })),
    ))
}

async fn link_stats(
    State(mut state): State<AppState>,
    headers: HeaderMap,
    Path(code): Path<String>,
) -> Result<impl IntoResponse, AppError> {
    authorize(&state, &headers)?;
    let (url, clicks) = links::stats(&mut state.redis, &code)
        .await?
        .ok_or(AppError::NotFound)?;
    Ok(Json(json!({ "url": url, "clicks": clicks })))
}

async fn follow_link(
    State(mut state): State<AppState>,
    Path(code): Path<String>,
) -> Result<Redirect, AppError> {
    let url = links::resolve(&mut state.redis, &code)
        .await?
        .ok_or(AppError::NotFound)?;
    // A temporary redirect: browsers cache permanent ones, and the clicks after
    // the first would never get here.
    Ok(Redirect::temporary(&url))
}

fn required_env(name: &str) -> Result<String, String> {
    env::var(name)
        .ok()
        .filter(|value| !value.is_empty())
        .ok_or_else(|| format!("{name} is not set, see .env.example"))
}

async fn shutdown_signal() {
    let ctrl_c = tokio::signal::ctrl_c();
    #[cfg(unix)]
    {
        use tokio::signal::unix::{SignalKind, signal};
        let mut terminate = signal(SignalKind::terminate()).expect("could not listen for SIGTERM");
        tokio::select! {
            _ = ctrl_c => {}
            _ = terminate.recv() => {}
        }
    }
    #[cfg(not(unix))]
    let _ = ctrl_c.await;
}

async fn run() -> Result<(), Box<dyn Error>> {
    let redis_url = required_env("REDIS_URL")?;
    let create_secret = required_env("CREATE_SECRET")?;
    let port = env::var("PORT").unwrap_or_else(|_| "8080".to_string());
    let base_url = env::var("BASE_URL").unwrap_or_else(|_| format!("http://localhost:{port}"));

    // Pick the crypto backend for TLS once, before the first connection.
    rustls::crypto::aws_lc_rs::default_provider()
        .install_default()
        .map_err(|_| "could not install the rustls crypto provider")?;

    // The defaults (1 s to connect, 500 ms per response) are tight when the app
    // and the database are in different regions.
    let config = ConnectionManagerConfig::new()
        .set_connection_timeout(Some(Duration::from_secs(5)))
        .set_response_timeout(Some(Duration::from_secs(2)));
    let redis = redis::Client::open(redis_url)?
        .get_connection_manager_with_config(config)
        .await?;

    let app = Router::new()
        .route("/links", post(create_link))
        .route("/links/{code}", get(link_stats))
        .route("/{code}", get(follow_link))
        .layer(TimeoutLayer::with_status_code(
            StatusCode::REQUEST_TIMEOUT,
            Duration::from_secs(10),
        ))
        .with_state(AppState {
            redis,
            base_url: base_url.trim_end_matches('/').into(),
            create_secret: create_secret.into(),
        });

    let listener = tokio::net::TcpListener::bind(format!("0.0.0.0:{port}")).await?;
    println!("listening on http://localhost:{port}");
    axum::serve(listener, app)
        .with_graceful_shutdown(shutdown_signal())
        .await?;
    Ok(())
}

#[tokio::main]
async fn main() -> ExitCode {
    match run().await {
        Ok(()) => ExitCode::SUCCESS,
        Err(err) => {
            eprintln!("error: {err}");
            ExitCode::FAILURE
        }
    }
}
