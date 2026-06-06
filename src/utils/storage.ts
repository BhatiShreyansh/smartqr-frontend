import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants';

// Token management (Async version for Expo Go compatibility)
export const StorageService = {
  setAccessToken: (token: string) => AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token),
  getAccessToken: async () => await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
  
  setRefreshToken: (token: string) => AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, token),
  getRefreshToken: async () => await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN),

  setUser: (user: object) => AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
  getUser: async () => {
    const val = await AsyncStorage.getItem(STORAGE_KEYS.USER);
    return val ? JSON.parse(val) : null;
  },

  setShop: (shop: object) => AsyncStorage.setItem(STORAGE_KEYS.SHOP, JSON.stringify(shop)),
  getShop: async () => {
    const val = await AsyncStorage.getItem(STORAGE_KEYS.SHOP);
    return val ? JSON.parse(val) : null;
  },

  clearAll: () => {
    AsyncStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    AsyncStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    AsyncStorage.removeItem(STORAGE_KEYS.USER);
    AsyncStorage.removeItem(STORAGE_KEYS.SHOP);
  },

  setOnboardingDone: () => AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, 'true'),
  isOnboardingDone: async () => {
    const val = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE);
    return val === 'true';
  },
};
