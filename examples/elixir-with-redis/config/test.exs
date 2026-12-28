import Config

# We don't run a server during test. If one is required,
# you can enable the server option below.
config :redix_demo, RedixDemoWeb.Endpoint,
  http: [ip: {127, 0, 0, 1}, port: 4002],
  secret_key_base: "Ml7/GCWgl8r4AbNTRsI0TPlgP0RKjtX9Erebx90NKacM9tWbsRYc0Fq3fUh/yPev",
  server: false

# Answer requests to the weather API from the tests
config :redix_demo, :weather_req_options, plug: {Req.Test, RedixDemoWeb.PageController}

# Print only warnings and errors during test
config :logger, level: :warning

# Initialize plugs at runtime for faster test compilation
config :phoenix, :plug_init_mode, :runtime
