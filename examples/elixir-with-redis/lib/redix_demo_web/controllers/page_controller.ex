defmodule RedixDemoWeb.PageController do
  use RedixDemoWeb, :controller

  require Logger

  # Cache the weather for 8 hours
  @cache_seconds 8 * 60 * 60

  defmodule Payload do
    defstruct query: nil, text: nil, error: nil, weather: nil, location: nil
  end

  def status(conn, _params) do
    case Redix.command(:redix, ["PING"]) do
      {:ok, response} ->
        render_home(conn, %Payload{
          text: "Redis Connection Status: Success! Response to 'PING': '#{response}'"
        })

      {:error, error} ->
        render_home(conn, %Payload{
          error: "Redis Connection Status: Error. Reason: #{Exception.message(error)}"
        })
    end
  end

  def home(conn, %{"text" => text}) when is_binary(text) and text != "" do
    case fetch_weather(text) do
      {:ok, %{"location" => location, "temp" => temp_c, "condition" => condition_text}} ->
        render_home(conn, %Payload{
          query: text,
          weather: "#{condition_text}, #{temp_c}",
          location: location
        })

      {:error, reason} ->
        render_home(conn, %Payload{query: text, error: reason})
    end
  end

  def home(conn, _params) do
    render_home(conn, %Payload{text: "Enter a location above to get the weather info!"})
  end

  defp render_home(conn, %Payload{} = payload) do
    render(conn, :home, Map.to_list(Map.from_struct(payload)))
  end

  defp fetch_weather(location) do
    case fetch_weather_from_cache(location) do
      {:ok, cached_weather} ->
        {:ok, cached_weather}

      {:error, :not_found} ->
        fetch_weather_from_api(location)

      {:error, reason} ->
        {:error, reason}
    end
  end

  # Function to fetch weather from Redis cache
  defp fetch_weather_from_cache(location) do
    case Redix.command(:redix, ["GET", "weather:#{location}"]) do
      {:ok, nil} ->
        {:error, :not_found}

      {:ok, cached_weather_json} ->
        {:ok, Jason.decode!(cached_weather_json)}

      {:error, _reason} ->
        {:error, "Failed to fetch weather data from cache."}
    end
  end

  # Function to fetch weather from the API
  defp fetch_weather_from_api(location) do
    options =
      [
        params: [key: System.get_env("WEATHER_API_KEY"), q: location, aqi: "no"],
        retry: false
      ] ++ Application.get_env(:redix_demo, :weather_req_options, [])

    case Req.get("https://api.weatherapi.com/v1/current.json", options) do
      {:ok, %{status: 200, body: body}} ->
        weather_info = get_weather_info(body)
        cache_weather_response(location, Jason.encode!(weather_info))
        {:ok, weather_info}

      # For example "No matching location found."
      {:ok, %{status: status, body: %{"error" => %{"message" => message}}}} ->
        {:error, "#{message} (#{status})"}

      {:ok, %{status: status}} ->
        {:error, "Failed to fetch weather data. (#{status})"}

      {:error, _reason} ->
        {:error, "Failed to fetch weather data."}
    end
  end

  # Function to cache weather response in Redis
  defp cache_weather_response(location, weather_data) do
    case Redix.command(:redix, ["SET", "weather:#{location}", weather_data, "EX", @cache_seconds]) do
      {:ok, _} ->
        :ok

      {:error, error} ->
        Logger.warning("Failed to cache weather data: #{Exception.message(error)}")
    end
  end

  defp get_weather_info(%{
         "location" => %{
           "name" => name,
           "region" => region
         },
         "current" => %{
           "temp_c" => temp_c,
           "condition" => %{
             "text" => condition_text
           }
         }
       }) do
    %{"location" => "#{name}, #{region}", "temp" => temp_c, "condition" => condition_text}
  end
end
