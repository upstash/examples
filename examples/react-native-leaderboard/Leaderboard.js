import React, { Component } from "react";
import { FlatList, StatusBar, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "./config";
import PlayerItem from "./PlayerItem";

export default class LeaderboardScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      players: [],
      message: "Loading...",
    };
  }

  async componentDidMount() {
    if (!API_URL) {
      this.setState({ message: "Set API_URL in config.js." });
      return;
    }
    try {
      const response = await fetch(`${API_URL}/getLeaderboard`);
      if (!response.ok) {
        throw new Error(`Unexpected status ${response.status}`);
      }
      const data = await response.json();
      this.setState({ players: data.leaderboard, message: "No scores yet." });
    } catch (err) {
      console.error(err);
      this.setState({ message: "Please try again later." });
    }
  }

  render() {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <StatusBar backgroundColor="#f4511e" />
        <FlatList
          data={this.state.players}
          keyExtractor={([user]) => user}
          renderItem={({ item: [user, score] }) => <PlayerItem user={user} score={score} />}
          ListEmptyComponent={<Text style={{ padding: 20 }}>{this.state.message}</Text>}
        />
      </SafeAreaView>
    );
  }
}
