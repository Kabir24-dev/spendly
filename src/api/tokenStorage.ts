import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'spendly-jwt';

export async function getToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    // If the secure storage cannot be read, act as if nobody is logged in
    return null;
  }
}

export async function saveToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    // Nothing to delete, or storage unavailable: either way we are logged out
  }
}