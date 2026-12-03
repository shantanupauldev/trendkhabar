import { createFileRoute } from '@tanstack/react-router'
import { newsSitemapResponse } from '#/server/feeds'

export const Route = createFileRoute('/news-sitemap.xml')({
  server: { handlers: { GET: () => newsSitemapResponse() } },
})
