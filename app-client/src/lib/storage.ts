import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

export async function getStoredItem(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    if (typeof globalThis.localStorage === "undefined") return null;
    return globalThis.localStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

export async function setStoredItem(key: string, value: string): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof globalThis.localStorage === "undefined") return;
    globalThis.localStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

export async function removeStoredItem(key: string): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof globalThis.localStorage === "undefined") return;
    globalThis.localStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function readJsonStorage<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await getStoredItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeJsonStorage<T>(key: string, value: T): Promise<void> {
  try {
    await setStoredItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or transient serialization errors
  }
}
