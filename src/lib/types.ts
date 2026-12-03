export type Lang = 'hi' | 'en'

export interface Category {
  id: number
  slug: string
  nameEn: string
  nameHi: string
  sortOrder: number
  showInNav: boolean
}

export interface ArticleCard {
  id: number
  slug: string
  lang: Lang
  title: string
  summary: string
  imageUrl: string | null
  categorySlug: string | null
  categoryName: string | null
  authorName: string
  isBreaking: boolean
  hasVideo: boolean
  views: number
  publishedAt: string | null
}

export interface Article extends ArticleCard {
  content: string
  imageKey: string | null
  imageCaption: string
  videoUrl: string
  tags: string[]
  categoryId: number | null
  isFeatured: boolean
  isTrending: boolean
  status: 'draft' | 'published'
  updatedAt: string
  focusKeyword: string
  seoTitle: string
  metaDescription: string
  seoScore: number
  noindex: boolean
}
