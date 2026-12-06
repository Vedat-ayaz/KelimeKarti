import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';
import { maybeRequestReview, REVIEW_AFTER_SESSIONS } from '../utils/reviewPrompt';

jest.mock('expo-store-review', () => ({
  isAvailableAsync: jest.fn(async () => true),
  requestReview: jest.fn(async () => undefined),
}));

describe('maybeRequestReview', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('asks only on the configured successful session', async () => {
    for (let i = 1; i < REVIEW_AFTER_SESSIONS; i += 1) await maybeRequestReview(true);
    expect(StoreReview.requestReview).not.toHaveBeenCalled();
    await maybeRequestReview(true);
    expect(StoreReview.requestReview).toHaveBeenCalledTimes(1);
    await maybeRequestReview(true);
    expect(StoreReview.requestReview).toHaveBeenCalledTimes(1);
  });

  it('does not count unsuccessful sessions', async () => {
    for (let i = 0; i < REVIEW_AFTER_SESSIONS + 2; i += 1) await maybeRequestReview(false);
    expect(StoreReview.requestReview).not.toHaveBeenCalled();
  });
});
