import { HeadContent, Scripts, createRootRoute, useRouterState } from '@tanstack/react-router'

import { NotFoundPage, ServerErrorPage } from '#/components/ErrorPage'
import { getSiteSettings } from '#/server/news'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  loader: () => getSiteSettings(),
  staleTime: 5 * 60_000,
  head: ({ loaderData: settings }) => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'TrendKhabar.com – Trending News in Hindi & English' },
      {
        name: 'description',
        content:
          'TrendKhabar.com – ताज़ा और ट्रेंडिंग ख़बरें हिंदी और English में। Latest trending news, updates and analysis.',
      },
      { name: 'theme-color', content: '#0a1f4e' },
      { property: 'og:site_name', content: 'TrendKhabar.com' },
      { property: 'og:image', content: 'https://trendkhabar.com/brand/og.jpg' },
      { name: 'twitter:card', content: 'summary_large_image' },
      ...(settings?.google_site_verification
        ? [{ name: 'google-site-verification', content: settings.google_site_verification }]
        : []),
      ...(settings?.bing_site_verification
        ? [{ name: 'msvalidate.01', content: settings.bing_site_verification }]
        : []),
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', type: 'image/png', href: '/brand/favicon.png' },
      { rel: 'apple-touch-icon', href: '/brand/logo-tk.png' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;600;700;800&display=swap',
      },
      { rel: 'alternate', type: 'application/rss+xml', title: 'TrendKhabar हिंदी', href: '/rss.xml?lang=hi' },
      { rel: 'alternate', type: 'application/rss+xml', title: 'TrendKhabar English', href: '/rss.xml?lang=en' },
    ],
    scripts: gaScripts(settings?.ga_measurement_id),
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFoundPage,
  errorComponent: ServerErrorPage,
})

function gaScripts(id: string | undefined) {
  if (!id || !/^G-[A-Z0-9]+$/.test(id)) return []
  return [
    { src: `https://www.googletagmanager.com/gtag/js?id=${id}`, async: true },
    {
      children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');`,
    },
  ]
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const lang = pathname.startsWith('/en') || pathname.startsWith('/admin') ? 'en' : 'hi'
  return (
    <html lang={lang}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
