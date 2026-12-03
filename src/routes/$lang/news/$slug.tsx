import { Link, createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { useState } from 'react'
import { GridCard, HeadlineList, Panel, SectionTitle, StoryImage } from '#/components/news'
import { SITE_URL, formatDate, t, youtubeId } from '#/lib/format'
import { getArticle } from '#/server/news'

export const Route = createFileRoute('/$lang/news/$slug')({
  loader: async ({ params }) => {
    const data = await getArticle({ data: { slug: params.slug } })
    if (!data) throw notFound()
    if (data.article.lang !== params.lang) {
      throw redirect({
        to: '/$lang/news/$slug',
        params: { lang: data.article.lang, slug: params.slug },
        statusCode: 301,
      })
    }
    return data
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const a = loaderData.article
    const url = `${SITE_URL}/${a.lang}/news/${a.slug}`
    const image = a.imageUrl ?? `${SITE_URL}/brand/og.jpg`
    const title = a.seoTitle || a.title
    const description = a.metaDescription || a.summary || a.title
    return {
      meta: [
        { title: `${title} – TrendKhabar` },
        { name: 'description', content: description },
        { name: 'keywords', content: [a.focusKeyword, ...a.tags].filter(Boolean).join(', ') },
        { name: 'robots', content: a.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large' },
        { property: 'og:type', content: 'article' },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
        { name: 'twitter:image', content: image },
        { property: 'og:url', content: url },
        { property: 'og:image', content: image },
        { property: 'article:published_time', content: a.publishedAt ?? '' },
      ],
      links: [{ rel: 'canonical', href: url }],
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: title,
            description,
            keywords: [a.focusKeyword, ...a.tags].filter(Boolean).join(', '),
            articleSection: a.categoryName ?? undefined,
            image: [image],
            datePublished: a.publishedAt,
            dateModified: a.updatedAt,
            inLanguage: a.lang === 'hi' ? 'hi-IN' : 'en-IN',
            author: { '@type': 'Person', name: a.authorName },
            publisher: {
              '@type': 'Organization',
              name: 'TrendKhabar.com',
              logo: { '@type': 'ImageObject', url: `${SITE_URL}/brand/logo-round.png` },
            },
            mainEntityOfPage: url,
          }).replace(/</g, '\\u003c'),
        },
      ],
    }
  },
  component: ArticlePage,
})

function ArticlePage() {
  const { article: a, related, latest } = Route.useLoaderData()
  const s = t(a.lang)
  const video = a.videoUrl ? youtubeId(a.videoUrl) : null

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <article className="min-w-0 rounded-lg bg-white p-4 shadow-sm sm:p-8">
        <nav className="mb-3 flex flex-wrap items-center gap-2 text-sm text-muted">
          <Link to="/$lang" params={{ lang: a.lang }} className="hover:text-brand">
            {s.home}
          </Link>
          {a.categorySlug && (
            <>
              <span>›</span>
              <Link
                to="/$lang/category/$slug"
                params={{ lang: a.lang, slug: a.categorySlug }}
                className="font-bold text-brand hover:underline"
              >
                {a.categoryName}
              </Link>
            </>
          )}
        </nav>

        {a.isBreaking && (
          <span className="mb-3 inline-block rounded bg-brand px-2 py-0.5 text-xs font-bold uppercase text-white">
            {s.breaking}
          </span>
        )}
        <h1 className="headline text-[1.9rem] text-ink sm:text-[2.4rem]">{a.title}</h1>
        {a.summary && (
          <p className="mt-3 border-l-4 border-brand pl-4 text-lg font-medium text-muted sm:text-xl">
            {a.summary}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-line py-3">
          <div className="flex items-center gap-3">
            <img src="/brand/logo-tk.png" alt="" className="h-10 w-10 rounded-full" />
            <div className="text-sm">
              <div className="font-bold">
                {s.by} {a.authorName}
              </div>
              <div className="text-muted">
                {formatDate(a.publishedAt, a.lang)}
                {a.updatedAt > (a.publishedAt ?? '') && (
                  <>
                    {' · '}
                    {s.updated}: {formatDate(a.updatedAt, a.lang)}
                  </>
                )}
              </div>
            </div>
          </div>
          <ShareBar title={a.title} path={`/${a.lang}/news/${a.slug}`} label={s.share} />
        </div>

        {video ? (
          <div className="mt-5 aspect-video overflow-hidden rounded-lg bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video}`}
              title={a.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          a.imageUrl && (
            <figure className="mt-5">
              <StoryImage story={a} eager className="aspect-video w-full rounded-lg" />
              {a.imageCaption && (
                <figcaption className="mt-2 text-sm text-muted">{a.imageCaption}</figcaption>
              )}
            </figure>
          )
        )}

        <div
          className="prose-news mt-6"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized on save by sanitizeArticleHtml (src/server/sanitize.ts)
          dangerouslySetInnerHTML={{ __html: a.content }}
        />

        {a.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {a.tags.map((tag) => (
              <Link
                key={tag}
                to="/$lang/search"
                params={{ lang: a.lang }}
                search={{ q: tag }}
                className="rounded-full bg-paper px-3 py-1 text-sm font-semibold text-navy hover:bg-brand hover:text-white"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {related.length > 0 && (
          <div className="mt-10">
            <SectionTitle>{s.related}</SectionTitle>
            <div className="grid gap-4 min-[400px]:grid-cols-2 md:grid-cols-3">
              {related.map((r) => (
                <GridCard key={r.id} story={r} />
              ))}
            </div>
          </div>
        )}
      </article>

      {latest.length > 0 && (
        <aside className="space-y-6 lg:sticky lg:top-14 lg:self-start">
          <Panel>
            <SectionTitle>{s.latest}</SectionTitle>
            <HeadlineList stories={latest} />
          </Panel>
        </aside>
      )}
    </div>
  )
}

function ShareBar({ title, path, label }: { title: string; path: string; label: string }) {
  const [copied, setCopied] = useState(false)
  const url = `${SITE_URL}${path}`
  const enc = encodeURIComponent
  const links = [
    { name: 'WhatsApp', href: `https://wa.me/?text=${enc(`${title} ${url}`)}`, bg: 'bg-[#25d366]', icon: 'W' },
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, bg: 'bg-[#1877f2]', icon: 'f' },
    { name: 'X', href: `https://x.com/intent/post?text=${enc(title)}&url=${enc(url)}`, bg: 'bg-black', icon: '𝕏' },
  ]
  return (
    <div role="group" className="flex items-center gap-2" aria-label={label}>
      {links.map((l) => (
        <a
          key={l.name}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${label}: ${l.name}`}
          className={`flex h-9 w-9 items-center justify-center rounded-full font-bold text-white hover:opacity-85 ${l.bg}`}
        >
          {l.icon}
        </a>
      ))}
      <button
        type="button"
        onClick={() => {
          navigator.clipboard.writeText(url).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          })
        }}
        className="h-9 rounded-full border border-line px-3 text-sm font-semibold hover:border-brand hover:text-brand"
      >
        {copied ? '✓' : '🔗'}
      </button>
    </div>
  )
}
