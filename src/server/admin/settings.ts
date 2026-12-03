import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { requireStaff } from '../admin-auth'
import { query } from '../db'
import { SETTING_KEYS, readSettings } from '../settings'
import { token } from './validation'

export const adminSettings = createServerFn({ method: 'POST' })
  .validator(z.object({ token }))
  .handler(async ({ data }) => {
    await requireStaff(data.token, 'admin')
    return readSettings()
  })

export const adminSaveSettings = createServerFn({ method: 'POST' })
  .validator(z.object({ token, values: z.record(z.string(), z.string().max(500)) }))
  .handler(async ({ data }) => {
    await requireStaff(data.token, 'admin')
    for (const [key, value] of Object.entries(data.values)) {
      if (!(SETTING_KEYS as readonly string[]).includes(key)) continue
      await query(
        `insert into site_settings (key, value) values ($1, $2)
         on conflict (key) do update set value = excluded.value`,
        [key, value.trim()],
      )
    }
    return { ok: true }
  })

export const adminSeoOverview = createServerFn({ method: 'POST' })
  .validator(z.object({ token }))
  .handler(async ({ data }) => {
    await requireStaff(data.token)
    const [summary] = await query(`select
      count(*)::int as total,
      coalesce(round(avg(seo_score)), 0)::int as avg_score,
      count(*) filter (where seo_score >= 80)::int as good,
      count(*) filter (where seo_score >= 50 and seo_score < 80)::int as ok,
      count(*) filter (where seo_score < 50)::int as poor,
      count(*) filter (where focus_keyword = '')::int as no_keyword,
      count(*) filter (where meta_description = '' and summary = '')::int as no_description,
      count(*) filter (where image_key is null)::int as no_image,
      count(*) filter (where noindex)::int as noindex
      from articles where status = 'published'`)
    const worst = await query(
      `select id, title, lang, slug, seo_score, focus_keyword from articles
       where status = 'published' order by seo_score asc, published_at desc limit 15`,
    )
    return {
      summary: summary as Record<string, number>,
      worst: worst.map((r) => ({
        id: r.id as number,
        title: r.title as string,
        lang: r.lang as string,
        slug: r.slug as string,
        seoScore: r.seo_score as number,
        focusKeyword: r.focus_keyword as string,
      })),
    }
  })
