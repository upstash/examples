import json
import os

import redis

if not os.environ.get("REDIS_URL"):
    raise RuntimeError("Set REDIS_URL to the TCP connection string of your database. It starts with rediss://")

# Created once, and reused while the function is warm
r = redis.Redis.from_url(os.environ["REDIS_URL"], decode_responses=True)

LEADERBOARD = "Leaderboard"


def respond(status_code, body):
    return {"statusCode": status_code, "body": json.dumps(body)}


def addScore(event, context):
    try:
        info = json.loads(event["body"])
        score = int(info["score"])
        player_name = info["firstname"] + "_" + info["lastname"]
    except (KeyError, TypeError, ValueError):
        return respond(400, {"message": "Send firstname, lastname and a numeric score."})

    r.zadd(LEADERBOARD, {player_name: score})
    return respond(200, {"message": "Score added successfully!"})


def getLeaderboard(event, context):
    score_list = r.zrange(LEADERBOARD, 0, -1, withscores=True, desc=True)
    return respond(200, {"message": "Leaderboard returned successfully!", "leaderboard": score_list})
