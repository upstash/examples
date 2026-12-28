defmodule RedixDemoWeb.PageControllerTest do
  use RedixDemoWeb.ConnCase

  alias RedixDemoWeb.PageController

  setup do
    location = "Test Location #{System.unique_integer([:positive])}"
    on_exit(fn -> Redix.command!(:redix, ["DEL", "weather:#{location}"]) end)
    {:ok, location: location}
  end

  test "GET / asks for a location", %{conn: conn} do
    conn = get(conn, ~p"/")
    assert html_response(conn, 200) =~ "Enter a location above to get the weather info!"
  end

  test "GET /status pings Redis", %{conn: conn} do
    conn = get(conn, ~p"/status")
    assert html_response(conn, 200) =~ "PONG"
  end

  test "GET /?text= caches the weather in Redis", %{conn: conn, location: location} do
    # Only one request is allowed, so the second page has to come from the cache
    Req.Test.expect(PageController, 1, fn api_conn ->
      assert %{"q" => ^location} = URI.decode_query(api_conn.query_string)

      Req.Test.json(api_conn, %{
        location: %{name: "Istanbul", region: "Istanbul"},
        current: %{temp_c: 21.5, condition: %{text: "Sunny"}}
      })
    end)

    for _ <- 1..2 do
      html = conn |> get(~p"/?#{[text: location]}") |> html_response(200)
      assert html =~ "Istanbul, Istanbul"
      assert html =~ "Sunny, 21.5 °C"
    end

    assert Redix.command!(:redix, ["TTL", "weather:#{location}"]) in 28_700..28_800
    Req.Test.verify!(PageController)
  end

  test "GET /?text= shows the error of the weather API", %{conn: conn, location: location} do
    Req.Test.stub(PageController, fn api_conn ->
      api_conn
      |> Plug.Conn.put_status(400)
      |> Req.Test.json(%{error: %{code: 1006, message: "No matching location found."}})
    end)

    conn = get(conn, ~p"/?#{[text: location]}")
    assert html_response(conn, 200) =~ "No matching location found. (400)"
  end
end
