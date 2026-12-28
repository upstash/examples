mod signature;

use std::{env, error::Error, process::ExitCode, sync::Arc, time::Duration};

use axum::{
    Json, Router,
    body::Bytes,
    extract::{DefaultBodyLimit, State},
    http::{HeaderMap, StatusCode, header::AUTHORIZATION},
    response::{IntoResponse, Response},
    routing::{get, post},
};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use subtle::ConstantTimeEq;

use signature::Receiver;

/// The message body: published by `POST /jobs`, delivered to `POST /jobs/process`.
#[derive(Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "kebab-case")]
enum Job {
    Welcome { email: String },
    DailyReport { email: String },
}

struct App {
    http: reqwest::Client,
    publish_url: String,
    token: String,
    receiver: Receiver,
    enqueue_secret: String,
}

fn error(status: StatusCode, message: &str) -> Response {
    (status, Json(json!({ "error": message }))).into_response()
}

fn header<'a>(headers: &'a HeaderMap, name: &str) -> &'a str {
    headers
        .get(name)
        .and_then(|value| value.to_str().ok())
        .unwrap_or_default()
}

/// Publishes a job and returns right away. It stands in for whatever starts a
/// job in your app.
async fn enqueue(
    State(app): State<Arc<App>>,
    headers: HeaderMap,
    Json(job): Json<Job>,
) -> Response {
    let expected = format!("Bearer {}", app.enqueue_secret);
    let given = header(&headers, AUTHORIZATION.as_str());
    if !bool::from(given.as_bytes().ct_eq(expected.as_bytes())) {
        return error(StatusCode::UNAUTHORIZED, "unauthorized");
    }

    match publish(&app, &job).await {
        Ok(reply) => (
            StatusCode::ACCEPTED,
            Json(json!({ "messageId": reply["messageId"] })),
        )
            .into_response(),
        Err(err) => {
            eprintln!("publish: {err}");
            error(StatusCode::BAD_GATEWAY, "could not publish the job")
        }
    }
}

/// `POST /v2/publish/{destination}`: https://upstash.com/docs/qstash/api
async fn publish(app: &App, job: &Job) -> reqwest::Result<Value> {
    app.http
        .post(&app.publish_url)
        .bearer_auth(&app.token)
        .header("Upstash-Retries", "3")
        .json(job)
        .send()
        .await?
        .error_for_status()?
        .json()
        .await
}

/// Called by QStash. The URL is public, so nothing in the request can be trusted
/// before the signature is verified. The signature covers the raw bytes, so the
/// handler takes `Bytes` and parses them afterwards.
async fn process(State(app): State<Arc<App>>, headers: HeaderMap, body: Bytes) -> Response {
    if let Err(err) = app
        .receiver
        .verify(header(&headers, "Upstash-Signature"), &body)
    {
        eprintln!("rejected a request: {err}");
        return error(StatusCode::UNAUTHORIZED, "invalid signature");
    }

    // QStash delivers at least once. The message ID stays the same across
    // retries, so use it as an idempotency key if running a job twice hurts.
    let message_id = header(&headers, "Upstash-Message-Id");

    let job: Job = match serde_json::from_slice(&body) {
        Ok(job) => job,
        Err(err) => {
            // Retrying can't fix this job. A 489 with this header moves it
            // straight to the dead letter queue.
            eprintln!("job {message_id} rejected: {err}");
            let status = StatusCode::from_u16(489).expect("489 is a valid status code");
            let headers = [("Upstash-NonRetryable-Error", "true")];
            return (headers, error(status, "unknown job")).into_response();
        }
    };

    // Any other non-2xx status makes QStash retry later.
    if let Err(err) = run_job(&job, message_id).await {
        eprintln!("job {message_id} failed: {err}");
        return error(StatusCode::INTERNAL_SERVER_ERROR, "job failed");
    }
    Json(json!({ "ok": true })).into_response()
}

/// Does the slow work. Replace the bodies with your own.
async fn run_job(job: &Job, message_id: &str) -> Result<(), Box<dyn Error + Send + Sync>> {
    tokio::time::sleep(Duration::from_secs(1)).await; // call your email provider here
    match job {
        Job::Welcome { email } => println!("sent welcome email to {email} (message {message_id})"),
        Job::DailyReport { email } => {
            println!("sent daily report to {email} (message {message_id})")
        }
    }
    Ok(())
}

/// The signing keys matter most here: with an empty key, anyone could forge a
/// signature that passes the check.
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
    let base_url = required_env("BASE_URL")?;
    let process_url = format!("{}/jobs/process", base_url.trim_end_matches('/'));
    let qstash_url = env::var("QSTASH_URL")
        .ok()
        .filter(|value| !value.is_empty())
        .unwrap_or_else(|| "https://qstash.upstash.io".to_string());

    let app = App {
        http: reqwest::Client::builder()
            .timeout(Duration::from_secs(10))
            .build()?,
        publish_url: format!(
            "{}/v2/publish/{process_url}",
            qstash_url.trim_end_matches('/')
        ),
        token: required_env("QSTASH_TOKEN")?,
        receiver: Receiver::new(
            &required_env("QSTASH_CURRENT_SIGNING_KEY")?,
            &required_env("QSTASH_NEXT_SIGNING_KEY")?,
            &process_url,
        )?,
        enqueue_secret: required_env("ENQUEUE_SECRET")?,
    };

    let router = Router::new()
        .route("/health", get(|| async { Json(json!({ "ok": true })) }))
        .route("/jobs", post(enqueue))
        .route("/jobs/process", post(process))
        .layer(DefaultBodyLimit::max(64 * 1024))
        .with_state(Arc::new(app));

    let port = env::var("PORT").unwrap_or_else(|_| "3000".to_string());
    let listener = tokio::net::TcpListener::bind(format!("0.0.0.0:{port}")).await?;
    println!("listening on port {port}, QStash delivers jobs to {process_url}");
    axum::serve(listener, router)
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
