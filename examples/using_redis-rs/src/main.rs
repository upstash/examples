use std::{env, error::Error, time::Duration};

use redis::Commands;

fn fetch_an_integer(connection_link: &str) -> redis::RedisResult<isize> {
    let client = redis::Client::open(connection_link)?;
    let mut con = client.get_connection_with_timeout(Duration::from_secs(10))?;

    let _: () = con.set("meaning-of-life", 42)?;
    con.get("meaning-of-life")
}

fn require_env(name: &str) -> Result<String, String> {
    env::var(name).map_err(|_| format!("{name} is not set"))
}

fn main() -> Result<(), Box<dyn Error>> {
    let host = require_env("UPSTASH_REDIS_HOST")?;
    let password = require_env("UPSTASH_REDIS_PASSWORD")?;
    let port = require_env("UPSTASH_REDIS_PORT")?;

    // Upstash requires TLS, so the scheme is rediss://
    let connection_link = format!("rediss://:{password}@{host}:{port}");

    let value = fetch_an_integer(&connection_link)?;
    assert_eq!(value, 42);
    println!("meaning-of-life: {value}");

    Ok(())
}
