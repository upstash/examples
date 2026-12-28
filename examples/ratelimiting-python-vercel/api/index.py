from http.server import BaseHTTPRequestHandler

from upstash_ratelimit import FixedWindow, Ratelimit
from upstash_redis import Redis

# Created outside the handler so warm invocations reuse it
ratelimit = Ratelimit(
    redis=Redis.from_env(),
    limiter=FixedWindow(max_requests=5, window=5, unit="s"),
)


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        response = ratelimit.limit("global")
        if response.allowed:
            self.respond(200, "Hello, world!")
        else:
            self.respond(429, "Rate limit exceeded")

    def respond(self, status, text):
        self.send_response(status)
        self.send_header("Content-type", "text/plain")
        self.end_headers()
        self.wfile.write(text.encode("utf-8"))
