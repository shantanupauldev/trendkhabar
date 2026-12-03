import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/admin')({
  ssr: false,
  head: () => ({
    meta: [{ title: 'Admin – TrendKhabar' }, { name: 'robots', content: 'noindex, nofollow' }],
  }),
  component: Outlet,
})
