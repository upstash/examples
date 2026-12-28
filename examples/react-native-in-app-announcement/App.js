import React from 'react';
import { Alert, StatusBar } from 'react-native';
import 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  UPSTASH_REDIS_REST_READONLY_TOKEN,
  UPSTASH_REDIS_REST_URL,
} from './config';
import { navigationRef } from './RootNavigation';

class Appp extends React.Component {
  async componentDidMount() {
    if (!UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_READONLY_TOKEN) {
      console.error(
        'Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_READONLY_TOKEN in config.js.',
      );
      return;
    }

    try {
      // The score of an announcement is its version. Ask for the latest one that was not shown yet.
      const version = Number(
        (await AsyncStorage.getItem('announcement_version')) ?? 0,
      );
      const response = await fetch(
        `${UPSTASH_REDIS_REST_URL}/zrevrangebyscore/Announcements/+inf/${version}/WITHSCORES/LIMIT/0/1`,
        {
          headers: {
            Authorization: `Bearer ${UPSTASH_REDIS_REST_READONLY_TOKEN}`,
          },
        },
      );
      const { result, error } = await response.json();
      if (error) {
        throw new Error(error);
      }

      if (result.length > 0) {
        const [message, score] = result;
        await AsyncStorage.setItem(
          'announcement_version',
          String(Number(score) + 1),
        );
        Alert.alert('You have new message!', message);
      }
    } catch (err) {
      console.error(err);
    }
  }

  render() {
    return (
      <SafeAreaView style={{ flex: 1, alignItems: 'center' }}>
        <StatusBar backgroundColor="#f4511e" />
      </SafeAreaView>
    );
  }
}

const Stack = createStackNavigator();

const springConfig = {
  animation: 'spring',
  config: {
    duration: 1000,
    stiffness: 1000,
    damping: 500,
    mass: 3,
    overshootClamping: true,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
  },
};

function App() {
  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator>
        <Stack.Screen
          options={{
            gestureEnabled: false,
            title: 'Announcements',
            headerTitleAlign: 'center',
            headerStyle: {
              backgroundColor: '#f4511e',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            transitionSpec: {
              open: springConfig,
              close: springConfig,
            },
          }}
          name="Appp"
          component={Appp}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default App;
