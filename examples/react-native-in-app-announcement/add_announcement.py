import os
import sys

import redis

if "REDIS_URL" not in os.environ:
    sys.exit("Set REDIS_URL to the TCP connection string of your database. It starts with rediss://")

r = redis.Redis.from_url(os.environ["REDIS_URL"], decode_responses=True)

message = sys.argv[1] if len(sys.argv) > 1 else "Please update the application before using it."

last_message = r.zrange("Announcements", 0, 0, desc=True, withscores=True)
print("last_message", last_message)
new_version = last_message[0][1] + 1 if last_message else 0
r.zadd("Announcements", {message: new_version})
