import { Outlet, createFileRoute, notFound } from '@tanstack/react-router'
import { BreakingTicker, SiteFooter, SiteHeader } from '#/components/layout'
import { isLang } from '#/lib/format'
import type { Lang } from '#/lib/types'
import { getLayout } from '#/server/news'

export const Route = createFileRoute('/$lang')({
  beforeLoad: ({ params }) => {
    if (!isLang(params.lang)) throw notFound()
    return { lang: params.lang as Lang }
  },
  loader: ({ context }) => getLayout({ data: { lang: context.lang } }),
  staleTime: 60_000,
  component: LangLayout,
})

function LangLayout() {
  const { lang } = Route.useRouteContext()
  const { categories, breaking } = Route.useLoaderData()
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader lang={lang} categories={categories} />
      <BreakingTicker lang={lang} stories={breaking} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5">
        <Outlet />
      </main>
      <SiteFooter lang={lang} categories={categories} />
    </div>
  )
}
