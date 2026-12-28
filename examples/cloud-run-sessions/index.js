import { RedisStore } from "connect-redis";
import express from "express";
import session from "express-session";
import { createClient } from "redis";

const { REDIS_URL, SESSION_SECRET, PORT = 8080 } = process.env;
if (!REDIS_URL || !SESSION_SECRET) {
  throw new Error("REDIS_URL and SESSION_SECRET must be set");
}

const client = createClient({ url: REDIS_URL });
client.on("error", (err) => console.error("Redis error", err));
await client.connect();

const app = express();

// Cloud Run terminates TLS in front of the container
app.set("trust proxy", 1);

app.use(
  session({
    store: new RedisStore({ client }),
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: "auto" },
  }),
);

app.use((req, res, next) => {
  // count the views of each path
  req.session.views ??= {};
  req.session.views[req.path] = (req.session.views[req.path] || 0) + 1;
  next();
});

app.get(["/", "/foo", "/bar"], (req, res) => {
  res.send(`you viewed this page ${req.session.views[req.path]} times`);
});

const server = app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`The app listening on port ${PORT}!`);
});

// Cloud Run sends SIGTERM before it stops an instance
process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);

function shutdown() {
  server.close(() => client.close());
}
