import type { Article, ArticleCard, Category, Lang } from '#/lib/types'
import { mediaUrl } from './db'

type Row = Record<string, any>

export const CARD_COLUMNS = `
  a.id, a.slug, a.lang, a.title, a.summary, a.image_key, a.author_name,
  a.is_breaking, a.video_url, a.views, a.published_at,
  c.slug as category_slug, c.name_en as category_en, c.name_hi as category_hi`

const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null)

export function toCategory(r: Row): Category {
  return {
    id: r.id,
    slug: r.slug,
    nameEn: r.name_en,
    nameHi: r.name_hi,
    sortOrder: r.sort_order,
    showInNav: r.show_in_nav,
  }
}

export function toCard(r: Row): ArticleCard {
  const lang = r.lang as Lang
  return {
    id: r.id,
    slug: r.slug,
    lang,
    title: r.title,
    summary: r.summary,
    imageUrl: mediaUrl(r.image_key),
    categorySlug: r.category_slug ?? null,
    categoryName: (lang === 'hi' ? r.category_hi : r.category_en) ?? null,
    authorName: r.author_name,
    isBreaking: r.is_breaking,
    hasVideo: Boolean(r.video_url),
    views: r.views,
    publishedAt: iso(r.published_at),
  }
}

export function toArticle(r: Row): Article {
  return {
    ...toCard(r),
    content: r.content,
    imageKey: r.image_key,
    imageCaption: r.image_caption,
    videoUrl: r.video_url,
    tags: r.tags ?? [],
    categoryId: r.category_id,
    isFeatured: r.is_featured,
    isTrending: r.is_trending,
    status: r.status,
    updatedAt: iso(r.updated_at) ?? new Date().toISOString(),
    focusKeyword: r.focus_keyword,
    seoTitle: r.seo_title,
    metaDescription: r.meta_description,
    seoScore: r.seo_score,
    noindex: r.noindex,
  }
}
