import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { slugify } from '#/lib/format'
import { requireStaff } from '../admin-auth'
import { query } from '../db'
import { toCategory } from '../mappers'
import { token } from './validation'

export const adminCategories = createServerFn({ method: 'POST' })
  .validator(z.object({ token }))
  .handler(async ({ data }) => {
    await requireStaff(data.token)
    const rows = await query(
      `select c.*, (select count(*)::int from articles a where a.category_id = c.id) as article_count
       from categories c order by sort_order, id`,
    )
    return rows.map((r) => ({ ...toCategory(r), articleCount: r.article_count as number }))
  })

export const adminSaveCategory = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      token,
      id: z.number().int().optional(),
      slug: z.string().trim().min(1).max(60),
      nameEn: z.string().trim().min(1).max(60),
      nameHi: z.string().trim().min(1).max(60),
      sortOrder: z.number().int().default(0),
      showInNav: z.boolean().default(true),
    }),
  )
  .handler(async ({ data }) => {
    await requireStaff(data.token, 'admin')
    const slug = slugify(data.slug)
    if (!slug) throw new Error('Slug must contain English letters or numbers')
    const values = [slug, data.nameEn, data.nameHi, data.sortOrder, data.showInNav]
    if (data.id) {
      await query(
        `update categories set slug = $1, name_en = $2, name_hi = $3, sort_order = $4, show_in_nav = $5 where id = $6`,
        [...values, data.id],
      )
    } else {
      await query(
        `insert into categories (slug, name_en, name_hi, sort_order, show_in_nav) values ($1, $2, $3, $4, $5)`,
        values,
      )
    }
    return { ok: true }
  })

export const adminDeleteCategory = createServerFn({ method: 'POST' })
  .validator(z.object({ token, id: z.number().int() }))
  .handler(async ({ data }) => {
    await requireStaff(data.token, 'admin')
    await query(`delete from categories where id = $1`, [data.id])
    return { ok: true }
  })
