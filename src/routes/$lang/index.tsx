import { Link, createFileRoute } from '@tanstack/react-router'
import {
  EmptyState,
  GridCard,
  HeadlineList,
  LeadStory,
  NumberedList,
  Panel,
  RowCard,
  SectionTitle,
} from '#/components/news'
import { SITE_URL, t } from '#/lib/format'
import type { Lang } from '#/lib/types'
import { getHome } from '#/server/news'

export const Route = createFileRoute('/$lang/')({
  loader: ({ params }) => getHome({ data: { lang: params.lang as Lang } }),
  staleTime: 30_000,
  head: ({ params, matches }) => {
    const settings = matches[0]?.loaderData as Record<string, string> | undefined
    const hi = params.lang === 'hi'
    const title =
      settings?.[`site_title_${params.lang}`] ||
      (hi
        ? 'TrendKhabar – ताज़ा ख़बरें, ट्रेंडिंग न्यूज़ हिंदी में'
        : 'TrendKhabar – Latest & Trending News in English')
    const description = settings?.[`site_description_${params.lang}`]
    return {
      meta: [
        { title },
        ...(description ? [{ name: 'description', content: description }] : []),
        { property: 'og:title', content: title },
      ],
      links: [
        { rel: 'canonical', href: `${SITE_URL}/${params.lang}` },
        { rel: 'alternate', hrefLang: 'hi', href: `${SITE_URL}/hi` },
        { rel: 'alternate', hrefLang: 'en', href: `${SITE_URL}/en` },
      ],
    }
  },
  component: Home,
})

function Home() {
  const { lang } = Route.useRouteContext()
  const s = t(lang)
  const { lead, secondary, topStories, trending, mostRead, videos, sections } =
    Route.useLoaderData()

  if (!lead) return <EmptyState lang={lang} />

  return (
    <div className="space-y-8">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <LeadStory story={lead} />
          {secondary.length > 0 && (
            <div className="grid gap-4 min-[400px]:grid-cols-2 md:grid-cols-4">
              {secondary.map((a) => (
                <GridCard key={a.id} story={a} />
              ))}
            </div>
          )}
        </div>
        <Panel>
          <SectionTitle>{s.topStories}</SectionTitle>
          {topStories.length ? (
            <HeadlineList stories={topStories} />
          ) : (
            <p className="text-muted">{s.noNews}</p>
          )}
        </Panel>
      </div>

      {trending.length > 0 && (
        <Panel>
          <SectionTitle>
            <span className="flex items-center gap-2">
              <span className="text-brand">▲</span>
              {s.trending}
            </span>
          </SectionTitle>
          <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4">
            {trending.map((a) => (
              <div key={a.id} className="w-56 shrink-0 snap-start sm:w-64">
                <GridCard story={a} />
              </div>
            ))}
          </div>
        </Panel>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {sections.map(({ category, articles }) => {
            const [first, ...rest] = articles
            return (
              <Panel key={category.id}>
                <SectionTitle
                  action={
                    <Link
                      to="/$lang/category/$slug"
                      params={{ lang, slug: category.slug }}
                      className="pb-1.5 text-sm font-bold text-brand hover:underline"
                    >
                      {s.seeAll} →
                    </Link>
                  }
                >
                  {lang === 'hi' ? category.nameHi : category.nameEn}
                </SectionTitle>
                <div className="grid gap-5 md:grid-cols-2">
                  <GridCard story={first} big />
                  <div className="space-y-4">
                    {rest.map((a) => (
                      <RowCard key={a.id} story={a} />
                    ))}
                  </div>
                </div>
              </Panel>
            )
          })}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-14 lg:self-start">
          {mostRead.length > 0 && (
            <Panel>
              <SectionTitle>{s.mostRead}</SectionTitle>
              <NumberedList stories={mostRead} />
            </Panel>
          )}
          {videos.length > 0 && (
            <section className="rounded-lg bg-navy p-4 text-white shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs">
                  ▶
                </span>
                {s.videos}
              </h2>
              <div className="grid gap-4 min-[400px]:grid-cols-2 lg:grid-cols-1">
                {videos.map((a) => (
                  <div key={a.id} className="[&_h3]:text-white">
                    <GridCard story={a} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}
