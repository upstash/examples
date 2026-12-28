from flask import Flask
from openai_request import complete_story, redis
from upstash_ratelimit import FixedWindow, Ratelimit

ratelimit = Ratelimit(
    redis=redis,
    limiter=FixedWindow(max_requests=2, window=10, unit="s"),
)

redis.set("story", "Once upon a time")
app = Flask(__name__)


@app.route("/")
def index():
    return "Ratelimit OpenAI requests!", 200, {"Content-type": "text/plain"}


@app.route("/openai")
def openai_request():
    # One limit for everyone. Use a user ID or an IP address for individual limits.
    response = ratelimit.limit("openai")

    if not response.allowed:
        print("Rate limit exceeded")
        return "Rate limit exceeded", 429, {"Content-type": "text/plain"}

    return complete_story(), 200, {"Content-type": "text/plain"}
