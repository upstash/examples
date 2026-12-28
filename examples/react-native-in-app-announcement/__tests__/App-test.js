/**
 * @format
 */

import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('../config', () => ({
  UPSTASH_REDIS_REST_URL: 'https://redis.example.com',
  UPSTASH_REDIS_REST_READONLY_TOKEN: 'test',
}));

// Keep the animations of the navigator from running after the test
jest.useFakeTimers();

const mockStorage = {};

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async key => mockStorage[key] ?? null,
    setItem: async (key, value) => {
      mockStorage[key] = value;
    },
  },
}));

it('shows the latest announcement, and remembers its version', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  global.fetch = jest.fn(async () => ({
    json: async () => ({ result: ['Please update', '4'] }),
  }));

  await ReactTestRenderer.act(async () => {
    ReactTestRenderer.create(<App />);
  });

  expect(alert).toHaveBeenCalledWith('You have new message!', 'Please update');
  expect(mockStorage.announcement_version).toBe('5');
});
