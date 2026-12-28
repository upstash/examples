import os

from flask import Flask

from huey import RedisHuey

host = os.environ['UPSTASH_REDIS_HOST']
password = os.environ['UPSTASH_REDIS_PASSWORD']
port = os.environ['UPSTASH_REDIS_PORT']

# Upstash requires TLS, so the scheme is rediss://
url = "rediss://:{}@{}:{}".format(password, host, port)
huey = RedisHuey('parallel-processing', url=url)

app = Flask(__name__)
