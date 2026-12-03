import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { z } from 'zod'
import { EmptyState, GridCard, LeadStory, Panel, RowCard, SectionTitle } from '#/components/news'
import { SITE_URL, t } from '#/lib/format'
import type { Lang } from '#/lib/types'
import { getCategoryPage } from '#/server/news'

export const Route = createFileRoute('/$lang/category/$slug')({
  validateSearch: z.object({ page: z.number().int().min(1).optional() }),
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: async ({ params, deps }) => {
    const data = await getCategoryPage({
      data: { lang: params.lang as Lang, slug: params.slug, page: deps.page },
    })
    if (!data) throw notFound()
    return data
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {}
    const c = loaderData.category
    const name = params.lang === 'hi' ? c.nameHi : c.nameEn
    return {
      meta: [{ title: `${name} News – TrendKhabar` }],
      links: [{ rel: 'canonical', href: `${SITE_URL}/${params.lang}/category/${c.slug}` }],
    }
  },
  component: CategoryPage,
})

function CategoryPage() {
  const { lang } = Route.useRouteContext()
  const { category, articles, hasMore } = Route.useLoaderData()
  const { page = 1 } = Route.useSearch()
  const s = t(lang)
  const name = lang === 'hi' ? category.nameHi : category.nameEn

  if (!articles.length) {
    return (
      <div className="space-y-5">
        <h1 className="text-3xl font-extrabold text-navy">{name}</h1>
        <EmptyState lang={lang} />
      </div>
    )
  }

  const [lead, ...rest] = page === 1 ? articles : [null, ...articles]
  const grid = rest.slice(0, 6)
  const list = rest.slice(6)

  return (
    <div className="space-y-6">
      <h1 className="border-l-4 border-brand pl-3 text-3xl font-extrabold text-navy">{name}</h1>
      {lead && <LeadStory story={lead} />}
      {grid.length > 0 && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {grid.map((a) => a && <GridCard key={a.id} story={a} big />)}
        </div>
      )}
      {list.length > 0 && (
        <Panel>
          <SectionTitle>{s.latest}</SectionTitle>
          <div className="grid gap-4 md:grid-cols-2">
            {list.map((a) => a && <RowCard key={a.id} story={a} />)}
          </div>
        </Panel>
      )}
      <div className="flex justify-center gap-3">
        {page > 1 && (
          <Link
            from={Route.fullPath}
            search={{ page: page - 1 }}
            className="rounded-full border border-navy px-5 py-2 font-bold text-navy hover:bg-navy hover:text-white"
          >
            ←
          </Link>
        )}
        {hasMore && (
          <Link
            from={Route.fullPath}
            search={{ page: page + 1 }}
            className="rounded-full bg-brand px-6 py-2 font-bold text-white hover:bg-brand-dark"
          >
            {s.loadMore} →
          </Link>
        )}
      </div>
    </div>
  )
}
