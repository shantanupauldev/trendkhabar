import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { EmptyState, RowCard } from '#/components/news'
import { t } from '#/lib/format'
import type { Lang } from '#/lib/types'
import { searchArticles } from '#/server/news'

export const Route = createFileRoute('/$lang/search')({
  validateSearch: z.object({ q: z.string().max(100).default('') }),
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: ({ params, deps }) =>
    searchArticles({ data: { lang: params.lang as Lang, q: deps.q } }),
  head: () => ({ meta: [{ title: 'Search – TrendKhabar' }, { name: 'robots', content: 'noindex' }] }),
  component: SearchPage,
})

function SearchPage() {
  const { lang } = Route.useRouteContext()
  const { q } = Route.useSearch()
  const results = Route.useLoaderData()
  const s = t(lang)
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-navy">
        {s.resultsFor}: <span className="text-brand">“{q}”</span>
      </h1>
      {results.length ? (
        <div className="grid gap-5 rounded-lg bg-white p-4 shadow-sm md:grid-cols-2">
          {results.map((a) => (
            <RowCard key={a.id} story={a} />
          ))}
        </div>
      ) : (
        <EmptyState lang={lang} message={s.noResults} />
      )}
    </div>
  )
}
