//! A small client for the Upstash Redis REST API. Every call is one HTTPS
//! request, so there is no connection to keep open between requests.

use serde_json::Value;
use worker::{Env, Error, Fetch, Headers, Method, Request, RequestInit, Result};

pub struct Redis {
    url: String,
    token: String,
}

impl Redis {
    pub fn from_env(env: &Env) -> Result<Self> {
        Ok(Self {
            url: env.secret("UPSTASH_REDIS_REST_URL")?.to_string(),
            token: env.secret("UPSTASH_REDIS_REST_TOKEN")?.to_string(),
        })
    }

    async fn send(&self, path: &str, body: &Value) -> Result<Value> {
        let headers = Headers::new();
        headers.set("Authorization", &format!("Bearer {}", self.token))?;
        headers.set("Content-Type", "application/json")?;

        let mut init = RequestInit::new();
        init.with_method(Method::Post)
            .with_headers(headers)
            .with_body(Some(body.to_string().into()));

        let url = format!("{}{path}", self.url.trim_end_matches('/'));
        let request = Request::new_with_init(&url, &init)?;
        Fetch::Request(request).send().await?.json().await
    }

    /// Runs one command, e.g. `["GET", "key"]`.
    pub async fn command(&self, command: Value) -> Result<Value> {
        reply_result(self.send("", &command).await?)
    }

    /// Runs several commands as one transaction, in one HTTP request.
    pub async fn multi(&self, commands: Value) -> Result<Vec<Value>> {
        match self.send("/multi-exec", &commands).await? {
            Value::Array(replies) => replies.into_iter().map(reply_result).collect(),
            // A transaction that fails as a whole returns one error object.
            other => {
                reply_result(other)?;
                Err(Error::RustError("unexpected transaction response".into()))
            }
        }
    }
}

/// Turns `{"result": ...}` into Ok and `{"error": "..."}` into Err.
fn reply_result(mut reply: Value) -> Result<Value> {
    if let Some(error) = reply.get("error").and_then(Value::as_str) {
        return Err(Error::RustError(format!("redis: {error}")));
    }
    Ok(reply.get_mut("result").map(Value::take).unwrap_or_default())
}
