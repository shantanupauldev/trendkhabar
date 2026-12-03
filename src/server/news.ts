import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import type { ArticleCard, Category } from '#/lib/types'
import { query } from './db'
import { CARD_COLUMNS, toArticle, toCard, toCategory } from './mappers'

const lang = z.enum(['hi', 'en'])

const FROM = `from articles a left join categories c on c.id = a.category_id`
const LIVE = `a.status = 'published' and a.published_at <= now()`

async function cards(where: string, params: unknown[], order: string, limit: number) {
  const rows = await query(
    `select ${CARD_COLUMNS} ${FROM} where ${LIVE} and ${where} order by ${order} limit ${limit}`,
    params,
  )
  return rows.map(toCard)
}

export const getLayout = createServerFn({ method: 'GET' })
  .validator(z.object({ lang }))
  .handler(async ({ data }) => {
    const [categories, breaking] = await Promise.all([
      query(`select * from categories order by sort_order, id`),
      cards(
        `a.lang = $1 and a.is_breaking`,
        [data.lang],
        'a.published_at desc',
        10,
      ),
    ])
    return { categories: categories.map(toCategory), breaking }
  })

export const getHome = createServerFn({ method: 'GET' })
  .validator(z.object({ lang }))
  .handler(async ({ data }) => {
    const l = [data.lang]
    const [featured, latest, trending, mostRead, videos] = await Promise.all([
      cards(`a.lang = $1 and a.is_featured`, l, 'a.published_at desc', 5),
      cards(`a.lang = $1`, l, 'a.published_at desc', 30),
      cards(`a.lang = $1 and a.is_trending`, l, 'a.published_at desc', 8),
      cards(
        `a.lang = $1 and a.published_at > now() - interval '7 days'`,
        l,
        'a.views desc',
        6,
      ),
      cards(`a.lang = $1 and a.video_url <> ''`, l, 'a.published_at desc', 4),
    ])

    const lead = featured[0] ?? latest[0] ?? null
    const used = new Set(lead ? [lead.id] : [])
    const take = (list: ArticleCard[], n: number) => {
      const out = list.filter((a) => !used.has(a.id)).slice(0, n)
      for (const a of out) used.add(a.id)
      return out
    }
    const secondary = take([...featured.slice(1), ...latest], 4)
    const topStories = take(latest, 8)

    const sectionRows = await query(
      `select * from (
         select ${CARD_COLUMNS},
           row_number() over (partition by a.category_id order by a.published_at desc) as rn
         ${FROM} where ${LIVE} and a.lang = $1 and a.category_id is not null
       ) s where rn <= 5`,
      l,
    )
    const bySlug = new Map<string, ArticleCard[]>()
    for (const r of sectionRows) {
      const card = toCard(r)
      const list = bySlug.get(card.categorySlug!) ?? []
      list.push(card)
      bySlug.set(card.categorySlug!, list)
    }
    const categories = (await query(`select * from categories order by sort_order, id`)).map(
      toCategory,
    )
    const sections = categories
      .filter((c) => bySlug.has(c.slug))
      .map((category) => ({ category, articles: bySlug.get(category.slug)! }))

    return {
      lead,
      secondary,
      topStories,
      trending,
      mostRead,
      videos,
      sections,
    }
  })

const PAGE_SIZE = 20

export const getCategoryPage = createServerFn({ method: 'GET' })
  .validator(z.object({ lang, slug: z.string(), page: z.number().int().min(1).default(1) }))
  .handler(async ({ data }) => {
    const rows = await query(`select * from categories where slug = $1`, [data.slug])
    if (!rows[0]) return null
    const category: Category = toCategory(rows[0])
    const articles = await cards(
      `a.lang = $1 and a.category_id = $2`,
      [data.lang, category.id],
      `a.published_at desc offset ${(data.page - 1) * PAGE_SIZE}`,
      PAGE_SIZE + 1,
    )
    return {
      category,
      articles: articles.slice(0, PAGE_SIZE),
      hasMore: articles.length > PAGE_SIZE,
    }
  })

export const getArticle = createServerFn({ method: 'GET' })
  .validator(z.object({ slug: z.string() }))
  .handler(async ({ data }) => {
    const rows = await query(
      `update articles a set views = a.views + 1
       from articles a2 left join categories c on c.id = a2.category_id
       where a.id = a2.id and a.slug = $1 and a.status = 'published' and a.published_at <= now()
       returning a.*, c.slug as category_slug, c.name_en as category_en, c.name_hi as category_hi`,
      [data.slug],
    )
    if (!rows[0]) return null
    const article = toArticle(rows[0])
    const related = await cards(
      `a.lang = $1 and a.id <> $2 and (a.category_id = $3 or a.tags && $4::text[])`,
      [article.lang, article.id, article.categoryId, article.tags],
      'a.published_at desc',
      6,
    )
    const latest = await cards(
      `a.lang = $1 and a.id <> $2`,
      [article.lang, article.id],
      'a.published_at desc',
      6,
    )
    return { article, related, latest }
  })

export const searchArticles = createServerFn({ method: 'GET' })
  .validator(z.object({ lang, q: z.string().max(100) }))
  .handler(async ({ data }) => {
    const q = data.q.trim()
    if (!q) return []
    return cards(
      `a.lang = $1 and (a.title ilike $2 or a.summary ilike $2 or $3 = any(a.tags))`,
      [data.lang, `%${q.replace(/[%_\\]/g, '\\$&')}%`, q],
      'a.published_at desc',
      30,
    )
  })

export const getSiteSettings = createServerFn({ method: 'GET' }).handler(async () => {
  const { readSettings } = await import('./settings')
  return readSettings()
})
