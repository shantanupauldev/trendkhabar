import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { requireStaff } from '../admin-auth'
import { query } from '../db'
import { token } from './validation'

export const adminMe = createServerFn({ method: 'POST' })
  .validator(z.object({ token }))
  .handler(async ({ data }) => {
    try {
      return { ok: true as const, staff: await requireStaff(data.token) }
    } catch (e) {
      return { ok: false as const, error: (e as Error).message }
    }
  })
export const adminUsers = createServerFn({ method: 'POST' })
  .validator(z.object({ token }))
  .handler(async ({ data }) => {
    const me = await requireStaff(data.token, 'admin')
    const rows = await query(
      `select u.id, u.name, u.email, u.role, u.banned, u."createdAt" as created_at,
         (select max(s."createdAt") from neon_auth.session s where s."userId" = u.id) as last_login,
         (select count(*)::int from articles a where a.author_name = u.name) as articles
       from neon_auth."user" u order by u."createdAt"`,
    )
    return {
      meId: me.id,
      users: rows.map((r) => ({
        id: r.id as string,
        name: r.name as string,
        email: r.email as string,
        role: (r.role as string) ?? 'user',
        banned: Boolean(r.banned),
        createdAt: new Date(r.created_at).toISOString(),
        lastLogin: r.last_login ? new Date(r.last_login).toISOString() : null,
        articles: r.articles as number,
      })),
    }
  })
