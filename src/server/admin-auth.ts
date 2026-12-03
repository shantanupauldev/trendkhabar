import { createRemoteJWKSet, jwtVerify } from 'jose'
import { query } from './db'

export type StaffRole = 'admin' | 'editor'

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined

/**
 * Verifies a Neon Auth JWT, then reads the user's role from neon_auth.user.
 * Only `admin` and `editor` users (not banned) may use the newsroom; `admin`
 * is required for users, categories and site settings.
 */
export async function requireStaff(token: string | undefined, need: StaffRole = 'editor') {
  if (!token) throw new Error('Unauthorized')
  jwks ??= createRemoteJWKSet(new URL(String(process.env.NEON_AUTH_JWKS_URL)))
  let sub: string
  try {
    const issuer = new URL(String(process.env.NEON_AUTH_BASE_URL)).origin
    const { payload } = await jwtVerify(token, jwks, { issuer })
    sub = String(payload.sub)
  } catch {
    throw new Error('Unauthorized')
  }
  const [user] = await query(
    `select id, email, name, role, banned from neon_auth."user" where id = $1`,
    [sub],
  )
  const role = user?.role as string | undefined
  if (!user || user.banned || (role !== 'admin' && role !== 'editor')) {
    throw new Error('Forbidden')
  }
  if (need === 'admin' && role !== 'admin') throw new Error('Only admins can do this')
  return {
    id: user.id as string,
    email: user.email as string,
    name: (user.name as string) || (user.email as string),
    role: role as StaffRole,
  }
}
