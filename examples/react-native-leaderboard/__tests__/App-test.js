/**
 * @format
 */

import React from "react";
import { Alert, Text, TextInput, TouchableHighlight } from "react-native";
import ReactTestRenderer from "react-test-renderer";
import App from "../App";
import LeaderboardScreen from "../Leaderboard";

jest.mock("../config", () => ({ API_URL: "https://api.example.com" }));

// Keep the animations of the navigator from running after the test
jest.useFakeTimers();

async function render(element) {
  let renderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(element);
  });
  return renderer.root;
}

it("submits a score", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  global.fetch = jest.fn(async () => ({ ok: true }));

  const root = await render(<App />);
  const [firstname, lastname, score] = root.findAllByType(TextInput);
  await ReactTestRenderer.act(async () => {
    firstname.props.onChangeText("Ada");
    lastname.props.onChangeText("Lovelace");
    score.props.onChangeText("42");
  });
  await ReactTestRenderer.act(async () => {
    root.findAllByType(TouchableHighlight)[0].props.onPress();
  });

  const [url, init] = global.fetch.mock.calls[0];
  expect(url).toBe("https://api.example.com/add");
  expect(JSON.parse(init.body)).toEqual({ firstname: "Ada", lastname: "Lovelace", score: 42 });
  expect(alert).toHaveBeenCalledWith("Done!", "Score added successfully!");
});

it("lists the scores", async () => {
  global.fetch = jest.fn(async () => ({
    ok: true,
    json: async () => ({ leaderboard: [["Ada_Lovelace", 42]] }),
  }));

  const root = await render(<LeaderboardScreen />);
  const texts = root.findAllByType(Text).map((text) => text.props.children);
  expect(texts).toEqual(["Ada_Lovelace", 42]);
});
