import { createFileRoute } from '@tanstack/react-router'
import { rssResponse } from '#/server/feeds'

export const Route = createFileRoute('/rss.xml')({
  server: {
    handlers: {
      GET: ({ request }) =>
        rssResponse(new URL(request.url).searchParams.get('lang') === 'en' ? 'en' : 'hi'),
    },
  },
})
