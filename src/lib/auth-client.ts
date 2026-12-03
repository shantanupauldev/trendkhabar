import { createAuthClient } from '@neon/auth'
import { BetterAuthReactAdapter } from '@neon/auth/react/adapters'

export const authClient = createAuthClient(import.meta.env.PUBLIC_NEON_AUTH_URL, {
  adapter: BetterAuthReactAdapter(),
})

const isJwt = (t: unknown): t is string => typeof t === 'string' && t.split('.').length === 3

export async function getToken() {
  // The Neon adapter puts the JWT on session.token and caches it until it expires.
  const { data } = await authClient.getSession()
  if (isJwt(data?.session?.token)) return data.session.token
  // Fallback: the jwt plugin's /token endpoint (present at runtime, not in the React types).
  const res = await (authClient as unknown as {
    token: () => Promise<{ data?: { token?: string } }>
  }).token()
  if (isJwt(res.data?.token)) return res.data.token
  throw new Error('Session expired. Please sign in again.')
}

export type StaffRole = 'admin' | 'editor' | 'user'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: StaffRole | null
  banned: boolean | null
  createdAt: string
}

type Result<T> = Promise<{ data: T | null; error: { message?: string } | null }>

/**
 * Better Auth admin plugin (enabled on Neon Auth). It exists on the client at
 * runtime but is missing from @neon/auth's React types, so it is typed here.
 * Only users whose role is `admin` can call these.
 */
export const adminApi = (authClient as unknown as {
  admin: {
    createUser(input: { email: string; password: string; name: string; role: StaffRole }): Result<{ user: AuthUser }>
    setRole(input: { userId: string; role: StaffRole }): Result<{ user: AuthUser }>
    banUser(input: { userId: string; banReason?: string }): Result<{ user: AuthUser }>
    unbanUser(input: { userId: string }): Result<{ user: AuthUser }>
    removeUser(input: { userId: string }): Result<{ success: boolean }>
    setUserPassword(input: { userId: string; newPassword: string }): Result<{ status: boolean }>
  }
}).admin

export async function unwrap<T>(p: Result<T>) {
  const { data, error } = await p
  if (error) throw new Error(error.message || 'Request failed')
  return data as T
}
