import { api } from './client';
import { clearToken, saveToken } from './tokenStorage';
import type { AuthResponse, AuthUser } from './types';

export async function login(identifier: string, password: string): Promise<AuthUser> {
  await clearToken(); // never carry an old session into a new login
  const { data } = await api.post<AuthResponse>('/auth/local', { identifier, password });
  await saveToken(data.jwt);
  return data.user;
}

export async function register(username: string, email: string, password: string): Promise<AuthUser> {
  await clearToken();
  const { data } = await api.post<AuthResponse>('/auth/local/register', { username, email, password });
  await saveToken(data.jwt);
  return data.user;
}

// The user the saved token belongs to (Strapi sends it without a "data" wrapper)
export async function fetchMe(): Promise<AuthUser> {
  const { data } = await api.get<AuthUser>('/users/me');
  return data;
}

export async function logout(): Promise<void> {
  await clearToken();
}