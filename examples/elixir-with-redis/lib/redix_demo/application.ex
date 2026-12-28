defmodule RedixDemo.Application do
  # See https://hexdocs.pm/elixir/Application.html
  # for more information on OTP Applications
  @moduledoc false

  use Application

  @impl true
  def start(_type, _args) do
    redis_url =
      System.get_env("REDIS_URL") ||
        raise """
        environment variable REDIS_URL is missing.
        For example: rediss://default:YOUR_TOKEN@YOUR_ENDPOINT.upstash.io:6379
        """

    # The private Upstash address inside of a Fly.io organization is IPv6 only
    socket_opts = if System.get_env("REDIS_IPV6") in ~w(true 1), do: [:inet6], else: []

    children = [
      RedixDemoWeb.Telemetry,
      {DNSCluster, query: Application.get_env(:redix_demo, :dns_cluster_query) || :ignore},
      {Phoenix.PubSub, name: RedixDemo.PubSub},
      {Redix, {redis_url, [name: :redix, socket_opts: socket_opts]}},
      # Start to serve requests, typically the last entry
      RedixDemoWeb.Endpoint
    ]

    # See https://hexdocs.pm/elixir/Supervisor.html
    # for other strategies and supported options
    opts = [strategy: :one_for_one, name: RedixDemo.Supervisor]
    Supervisor.start_link(children, opts)
  end

  # Tell Phoenix to update the endpoint configuration
  # whenever the application is updated.
  @impl true
  def config_change(changed, _new, removed) do
    RedixDemoWeb.Endpoint.config_change(changed, removed)
    :ok
  end
end
