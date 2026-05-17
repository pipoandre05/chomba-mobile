import * as SecureStore from 'expo-secure-store'

const BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3003'

export type AuthUser = {
  id: string
  email: string
  name: string
  photo?: string
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const res = await fetch(`${BASE}/api/auth/mobile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? 'Error al iniciar sesión')
  }
  const { token, user } = await res.json()
  await SecureStore.setItemAsync('auth_token', token)
  await SecureStore.setItemAsync('auth_user', JSON.stringify(user))
  return user
}

export async function register(name: string, email: string, password: string): Promise<void> {
  const res = await fetch(`${BASE}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? 'Error al registrarse')
  }
}

export async function logout(): Promise<void> {
  await SecureStore.deleteItemAsync('auth_token')
  await SecureStore.deleteItemAsync('auth_user')
}

export async function getStoredUser(): Promise<AuthUser | null> {
  const raw = await SecureStore.getItemAsync('auth_user')
  if (!raw) return null
  try { return JSON.parse(raw) } catch { return null }
}
