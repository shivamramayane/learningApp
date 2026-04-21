// services/secureStorage.ts
import * as SecureStore from 'expo-secure-store';

class SecureStorageService {
  async set(key: string, value: string): Promise<void> {
    try {
      // Validate that value is a string
      if (typeof value !== 'string') {
        throw new Error(
          `Invalid value provided to SecureStore. Values must be strings; received ${typeof value}. ` +
          `Consider JSON-encoding your values if they are serializable.`
        );
      }
      
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.error(`SecureStore set error for key ${key}:`, error);
      throw error;
    }
  }

  async get(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error(`SecureStore get error for key ${key}:`, error);
      return null;
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error(`SecureStore delete error for key ${key}:`, error);
    }
  }
}

export const secureStorage = new SecureStorageService();
