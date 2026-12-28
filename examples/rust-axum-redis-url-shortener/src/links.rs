//! The Redis side of the app. A link is a hash, `link:{code}`, with the fields
//! `url` and `clicks`. It expires on its own.

use nanoid::nanoid;
use redis::{AsyncCommands, RedisResult, Script, aio::ConnectionManager};

const CODE_LENGTH: usize = 7;

/// Counts a click and returns the target URL. The script runs atomically in one
/// round trip, so a link that expires in between can't leave a counter behind.
const RESOLVE: &str = r#"
local url = redis.call("HGET", KEYS[1], "url")
if url then
  redis.call("HINCRBY", KEYS[1], "clicks", 1)
end
return url
"#;

fn key(code: &str) -> String {
    format!("link:{code}")
}

/// Stores the URL under a new random code and returns the code.
pub async fn create(redis: &mut ConnectionManager, url: &str, ttl: i64) -> RedisResult<String> {
    loop {
        let code = nanoid!(CODE_LENGTH);
        let key = key(&code);
        // HSETNX doesn't overwrite, so a code that is already taken stays as it
        // is and the loop tries another one. In the same way, NX keeps the
        // expiry of the existing link.
        let (created,): (bool,) = redis::pipe()
            .atomic()
            .hset_nx(&key, "url", url)
            .expire(&key, ttl)
            .arg("NX")
            .ignore()
            .query_async(redis)
            .await?;
        if created {
            return Ok(code);
        }
    }
}

pub async fn resolve(redis: &mut ConnectionManager, code: &str) -> RedisResult<Option<String>> {
    let script = Script::new(RESOLVE);
    let invocation = script.key(key(code));
    match invocation.invoke_async(redis).await {
        // The first command after Redis closed an idle connection fails, and the
        // manager reconnects for the next one. Trying again is fine here: at
        // worst it counts one click twice.
        Err(err) if err.is_connection_dropped() => invocation.invoke_async(redis).await,
        result => result,
    }
}

/// Returns the URL and the number of clicks.
pub async fn stats(
    redis: &mut ConnectionManager,
    code: &str,
) -> RedisResult<Option<(String, u64)>> {
    let (url, clicks): (Option<String>, Option<u64>) =
        redis.hmget(key(code), &["url", "clicks"]).await?;
    Ok(url.map(|url| (url, clicks.unwrap_or(0))))
}
