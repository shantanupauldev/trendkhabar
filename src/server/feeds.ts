import { sitePages } from '#/lib/site-pages'
import { SITE_URL } from '#/lib/format'
import { mediaUrl, query } from './db'

const xml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const headers = (type: string) => ({
  'content-type': `${type}; charset=utf-8`,
  'cache-control': 'public, max-age=600',
})

const LIVE = `status = 'published' and published_at <= now() and not noindex`

export async function sitemapResponse() {
  const [articles, categories] = await Promise.all([
    query(`select lang, slug, updated_at, image_key, title from articles where ${LIVE}
           order by published_at desc limit 45000`),
    query(`select slug from categories`),
  ])
  const urls: string[] = []
  for (const lang of ['hi', 'en']) {
    urls.push(`<url><loc>${SITE_URL}/${lang}</loc><changefreq>hourly</changefreq><priority>1.0</priority></url>`)
    for (const slug of Object.keys(sitePages)) {
      urls.push(`<url><loc>${SITE_URL}/${lang}/${slug}</loc></url>`)
    }
    for (const c of categories) {
      urls.push(`<url><loc>${SITE_URL}/${lang}/category/${c.slug}</loc><changefreq>hourly</changefreq><priority>0.8</priority></url>`)
    }
  }
  for (const a of articles) {
    const img = mediaUrl(a.image_key)
    urls.push(
      `<url><loc>${SITE_URL}/${a.lang}/news/${xml(a.slug)}</loc><lastmod>${new Date(a.updated_at).toISOString()}</lastmod>${
        img ? `<image:image><image:loc>${xml(img)}</image:loc><image:title>${xml(a.title)}</image:title></image:image>` : ''
      }</url>`,
    )
  }
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>`
  return new Response(body, { headers: headers('application/xml') })
}

export async function newsSitemapResponse() {
  const rows = await query(
    `select lang, slug, title, published_at, tags, focus_keyword from articles
     where ${LIVE} and published_at > now() - interval '48 hours'
     order by published_at desc limit 1000`,
  )
  const items = rows.map(
    (a) => `<url><loc>${SITE_URL}/${a.lang}/news/${xml(a.slug)}</loc><news:news>
<news:publication><news:name>TrendKhabar</news:name><news:language>${a.lang}</news:language></news:publication>
<news:publication_date>${new Date(a.published_at).toISOString()}</news:publication_date>
<news:title>${xml(a.title)}</news:title>${
      a.focus_keyword || a.tags?.length
        ? `<news:keywords>${xml([a.focus_keyword, ...(a.tags ?? [])].filter(Boolean).join(', '))}</news:keywords>`
        : ''
    }
</news:news></url>`,
  )
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${items.join('\n')}
</urlset>`
  return new Response(body, { headers: headers('application/xml') })
}

export async function rssResponse(lang: 'hi' | 'en') {
  const rows = await query(
    `select slug, title, summary, meta_description, published_at, image_key, author_name from articles
     where ${LIVE} and lang = $1 order by published_at desc limit 50`,
    [lang],
  )
  const items = rows.map((a) => {
    const link = `${SITE_URL}/${lang}/news/${a.slug}`
    const img = mediaUrl(a.image_key)
    return `<item><title>${xml(a.title)}</title><link>${xml(link)}</link><guid isPermaLink="true">${xml(link)}</guid>
<pubDate>${new Date(a.published_at).toUTCString()}</pubDate><dc:creator>${xml(a.author_name)}</dc:creator>
<description>${xml(a.meta_description || a.summary)}</description>${
      img ? `<enclosure url="${xml(img)}" type="image/jpeg" />` : ''
    }</item>`
  })
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${lang === 'hi' ? 'TrendKhabar – हिंदी' : 'TrendKhabar – English'}</title>
<link>${SITE_URL}/${lang}</link>
<atom:link href="${SITE_URL}/rss.xml?lang=${lang}" rel="self" type="application/rss+xml" />
<description>${lang === 'hi' ? 'ताज़ा और ट्रेंडिंग ख़बरें' : 'Latest trending news'}</description>
<language>${lang === 'hi' ? 'hi-IN' : 'en-IN'}</language>
${items.join('\n')}
</channel>
</rss>`
  return new Response(body, { headers: headers('application/rss+xml') })
}

export function robotsResponse() {
  const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /*/search

Sitemap: ${SITE_URL}/sitemap.xml
Sitemap: ${SITE_URL}/news-sitemap.xml
`
  return new Response(body, { headers: headers('text/plain') })
}
