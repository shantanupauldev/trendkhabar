import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { slugify } from '#/lib/format'
import { requireStaff } from '../admin-auth'
import { query } from '../db'
import { CARD_COLUMNS, toArticle, toCard } from '../mappers'
import { sanitizeArticleHtml } from '../sanitize'
import { token } from './validation'
import { media } from './media'

export const adminDashboard = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      token,
      q: z.string().default(''),
      lang: z.enum(['all', 'hi', 'en']).default('all'),
      status: z.enum(['all', 'draft', 'published']).default('all'),
    }),
  )
  .handler(async ({ data }) => {
    await requireStaff(data.token)
    const where = ['true']
    const params: unknown[] = []
    if (data.lang !== 'all') {
      params.push(data.lang)
      where.push(`a.lang = $${params.length}`)
    }
    if (data.status !== 'all') {
      params.push(data.status)
      where.push(`a.status = $${params.length}`)
    }
    if (data.q.trim()) {
      params.push(`%${data.q.trim()}%`)
      where.push(`a.title ilike $${params.length}`)
    }
    const [rows, stats] = await Promise.all([
      query(
        `select ${CARD_COLUMNS}, a.status, a.is_featured, a.is_trending, a.updated_at,
           a.seo_score, a.focus_keyword
         from articles a left join categories c on c.id = a.category_id
         where ${where.join(' and ')}
         order by coalesce(a.published_at, a.updated_at) desc limit 200`,
        params,
      ),
      query(`select
        count(*)::int as total,
        count(*) filter (where status = 'published')::int as published,
        count(*) filter (where status = 'draft')::int as drafts,
        count(*) filter (where lang = 'hi')::int as hindi,
        count(*) filter (where lang = 'en')::int as english,
        coalesce(sum(views), 0)::int as views,
        coalesce(round(avg(seo_score)), 0)::int as avg_seo
        from articles`),
    ])
    return {
      stats: stats[0] as Record<string, number>,
      articles: rows.map((r) => ({
        ...toCard(r),
        status: r.status as 'draft' | 'published',
        isFeatured: r.is_featured as boolean,
        isTrending: r.is_trending as boolean,
        seoScore: r.seo_score as number,
        focusKeyword: r.focus_keyword as string,
      })),
    }
  })

export const adminGetArticle = createServerFn({ method: 'POST' })
  .validator(z.object({ token, id: z.number().int() }))
  .handler(async ({ data }) => {
    await requireStaff(data.token)
    const rows = await query(
      `select a.*, c.slug as category_slug, c.name_en as category_en, c.name_hi as category_hi
       from articles a left join categories c on c.id = a.category_id where a.id = $1`,
      [data.id],
    )
    return rows[0] ? toArticle(rows[0]) : null
  })

const articleInput = z.object({
  token,
  id: z.number().int().optional(),
  lang: z.enum(['hi', 'en']),
  title: z.string().trim().min(3).max(300),
  slug: z.string().trim().max(200).default(''),
  summary: z.string().max(1000).default(''),
  content: z.string().max(200_000).default(''),
  imageKey: z.string().nullable().default(null),
  imageCaption: z.string().max(300).default(''),
  videoUrl: z.string().max(500).default(''),
  categoryId: z.number().int().nullable().default(null),
  authorName: z.string().max(100).default('TrendKhabar Desk'),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  isBreaking: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  status: z.enum(['draft', 'published']),
  publishedAt: z.string().nullable().default(null),
  focusKeyword: z.string().trim().max(100).default(''),
  seoTitle: z.string().trim().max(200).default(''),
  metaDescription: z.string().trim().max(400).default(''),
  seoScore: z.number().int().min(0).max(100).default(0),
  noindex: z.boolean().default(false),
})

async function uniqueSlug(base: string, id: number | undefined) {
  let slug = slugify(base) || `news-${Date.now().toString(36)}`
  for (let i = 0; i < 5; i++) {
    const taken = await query(`select 1 from articles where slug = $1 and id <> $2`, [
      slug,
      id ?? 0,
    ])
    if (!taken.length) return slug
    slug = `${slugify(base) || 'news'}-${Math.random().toString(36).slice(2, 7)}`
  }
  throw new Error('Could not generate a unique slug')
}

export const adminSaveArticle = createServerFn({ method: 'POST' })
  .validator(articleInput)
  .handler(async ({ data }) => {
    await requireStaff(data.token)
    const slug = await uniqueSlug(data.slug || data.title, data.id)
    const publishedAt =
      data.status === 'published' ? (data.publishedAt ?? new Date().toISOString()) : data.publishedAt
    const values = [
      slug,
      data.lang,
      data.title,
      data.summary,
      sanitizeArticleHtml(data.content),
      data.imageKey,
      data.imageCaption,
      data.videoUrl,
      data.categoryId,
      data.authorName || 'TrendKhabar Desk',
      data.tags,
      data.isBreaking,
      data.isFeatured,
      data.isTrending,
      data.status,
      publishedAt,
      data.focusKeyword,
      data.seoTitle,
      data.metaDescription,
      data.seoScore,
      data.noindex,
    ]
    const cols = `slug, lang, title, summary, content, image_key, image_caption, video_url,
      category_id, author_name, tags, is_breaking, is_featured, is_trending, status, published_at,
      focus_keyword, seo_title, meta_description, seo_score, noindex`
    const rows = data.id
      ? await query(
          `update articles set (${cols}, updated_at) =
           ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, now())
           where id = $22 returning id, slug, published_at`,
          [...values, data.id],
        )
      : await query(
          `insert into articles (${cols}) values
           ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
           returning id, slug, published_at`,
          values,
        )
    if (!rows[0]) throw new Error('Article not found')
    return {
      id: rows[0].id as number,
      slug: rows[0].slug as string,
      publishedAt: rows[0].published_at ? new Date(rows[0].published_at).toISOString() : null,
    }
  })

export const adminDeleteArticle = createServerFn({ method: 'POST' })
  .validator(z.object({ token, id: z.number().int() }))
  .handler(async ({ data }) => {
    await requireStaff(data.token)
    const rows = await query(`delete from articles where id = $1 returning image_key`, [data.id])
    const key = rows[0]?.image_key as string | null
    if (key && !/^https?:/.test(key)) {
      const inUse = await query(`select 1 from articles where image_key = $1 limit 1`, [key])
      if (!inUse.length) await media().delete(key).catch(() => {})
    }
    return { ok: true }
  })
