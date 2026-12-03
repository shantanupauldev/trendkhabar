import type { Lang } from './types'

export const SITE_URL = 'https://trendkhabar.com'

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

const locale = (lang: Lang) => (lang === 'hi' ? 'hi-IN' : 'en-IN')

export function formatDate(iso: string | null, lang: Lang) {
  if (!iso) return ''
  return new Intl.DateTimeFormat(locale(lang), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(iso))
}

export function timeAgo(iso: string | null, lang: Lang) {
  if (!iso) return ''
  const seconds = Math.round((new Date(iso).getTime() - Date.now()) / 1000)
  const rtf = new Intl.RelativeTimeFormat(locale(lang), { numeric: 'auto' })
  const abs = Math.abs(seconds)
  if (abs < 60) return rtf.format(Math.round(seconds), 'second')
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), 'hour')
  if (abs < 86400 * 7) return rtf.format(Math.round(seconds / 86400), 'day')
  return formatDate(iso, lang)
}

export function todayLabel(lang: Lang) {
  return new Intl.DateTimeFormat(locale(lang), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(new Date())
}

export function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/)
  return m?.[1] ?? null
}

const STRINGS = {
  hi: {
    breaking: 'ब्रेकिंग न्यूज़',
    home: 'होम',
    topStories: 'टॉप स्टोरीज़',
    latest: 'ताज़ा ख़बरें',
    trending: 'ट्रेंडिंग',
    mostRead: 'सबसे ज़्यादा पढ़ी गई',
    videos: 'वीडियो',
    readMore: 'और पढ़ें',
    seeAll: 'सभी देखें',
    related: 'संबंधित ख़बरें',
    search: 'खोजें',
    searchPlaceholder: 'ख़बरें खोजें…',
    noNews: 'अभी कोई ख़बर नहीं है। जल्द ही नई ख़बरें आएँगी।',
    noResults: 'कोई ख़बर नहीं मिली।',
    resultsFor: 'खोज परिणाम',
    tagline: 'ख़बर वही, जो ट्रेंड में',
    by: 'द्वारा',
    updated: 'अपडेट',
    share: 'शेयर करें',
    categories: 'कैटेगरी',
    about: 'हमारे बारे में',
    contact: 'संपर्क',
    loadMore: 'और ख़बरें',
    views: 'बार पढ़ा गया',
    notFound: 'यह पेज नहीं मिला',
    backHome: 'होम पर जाएँ',
    rights: 'सर्वाधिकार सुरक्षित',
    switchTo: 'English',
  },
  en: {
    breaking: 'Breaking News',
    home: 'Home',
    topStories: 'Top Stories',
    latest: 'Latest News',
    trending: 'Trending',
    mostRead: 'Most Read',
    videos: 'Videos',
    readMore: 'Read more',
    seeAll: 'See all',
    related: 'Related Stories',
    search: 'Search',
    searchPlaceholder: 'Search news…',
    noNews: 'No stories yet. Fresh news is on the way.',
    noResults: 'No stories found.',
    resultsFor: 'Search results',
    tagline: 'News that is trending',
    by: 'By',
    updated: 'Updated',
    share: 'Share',
    categories: 'Categories',
    about: 'About us',
    contact: 'Contact',
    loadMore: 'More stories',
    views: 'reads',
    notFound: 'Page not found',
    backHome: 'Go to home',
    rights: 'All rights reserved',
    switchTo: 'हिंदी',
  },
} as const

export type Strings = Record<keyof (typeof STRINGS)['hi'], string>

export function t(lang: Lang): Strings {
  return STRINGS[lang]
}

export function isLang(v: string): v is Lang {
  return v === 'hi' || v === 'en'
}
