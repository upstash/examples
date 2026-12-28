from openai import OpenAI
from upstash_redis import Redis

# Reads UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN
redis = Redis.from_env()

# Reads OPENAI_API_KEY
client = OpenAI()

INSTRUCTIONS = """You are the Story Generator 3000, a machine designed to find words to advance stories.
Return the single word that comes next in the story you are given, and nothing else."""


def complete_story():
    story = redis.get("story") or "Once upon a time"
    print("Current story: " + story)

    response = client.responses.create(
        model="gpt-6-luna",
        reasoning={"effort": "none"},
        instructions=INSTRUCTIONS,
        input=story,
    )

    new_word = response.output_text.strip()
    print("New word: " + new_word)

    advanced_story = story + " " + new_word
    print("Advanced story: " + advanced_story)

    redis.set("story", advanced_story)

    return advanced_story
