// services/storage.ts
// Using AsyncStorage as MMKV requires native build; 
// MMKV interface-compatible wrapper for easy swap

import AsyncStorage from '@react-native-async-storage/async-storage';

class StorageService {
  async set(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.error(`Storage set error for key ${key}:`, error);
    }
  }

  async get(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.error(`Storage get error for key ${key}:`, error);
      return null;
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Storage delete error for key ${key}:`, error);
    }
  }

  async setObject<T>(key: string, value: T): Promise<void> {
    await this.set(key, JSON.stringify(value));
  }

  async getObject<T>(key: string): Promise<T | null> {
    const value = await this.get(key);
    if (!value) return null;
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }

  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Storage clear error:', error);
    }
  }
}

export const storage = new StorageService();

// MMKV usage note:
// When running on a real device with native build, replace StorageService with:
// import { MMKV } from 'react-native-mmkv';
// export const storage = new MMKV();
// The MMKV API is synchronous: storage.set(key, value), storage.getString(key), storage.delete(key)
