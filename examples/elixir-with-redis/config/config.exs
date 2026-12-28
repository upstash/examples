# This file is responsible for configuring your application
# and its dependencies with the aid of the Config module.
#
# This configuration file is loaded before any dependency and
# is restricted to this project.

# General application configuration
import Config

config :redix_demo,
  generators: [timestamp_type: :utc_datetime]

# Configures the endpoint
config :redix_demo, RedixDemoWeb.Endpoint,
  url: [host: "localhost"],
  adapter: Bandit.PhoenixAdapter,
  render_errors: [
    formats: [html: RedixDemoWeb.ErrorHTML, json: RedixDemoWeb.ErrorJSON],
    layout: false
  ],
  pubsub_server: RedixDemo.PubSub,
  live_view: [signing_salt: "7t3LuQbU"]

# Configure tailwind (the version is required)
config :tailwind,
  version: "4.3.3",
  redix_demo: [
    args: ~w(
      --input=assets/css/app.css
      --output=priv/static/assets/app.css
    ),
    cd: Path.expand("..", __DIR__)
  ]

# Configures Elixir's Logger
config :logger, :default_formatter,
  format: "$time $metadata[$level] $message\n",
  metadata: [:request_id]

# Use Jason for JSON parsing in Phoenix
config :phoenix, :json_library, Jason

# Import environment specific config. This must remain at the bottom
# of this file so it overrides the configuration defined above.
import_config "#{config_env()}.exs"
