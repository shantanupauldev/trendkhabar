import { createFileRoute } from '@tanstack/react-router'
import { SiteInformationPage } from '#/components/SitePage'
import { sitePages } from '#/lib/site-pages'

export const Route = createFileRoute('/$lang/about-us')({
  head: ({ params }) => ({
    meta: [{ title: `${sitePages['about-us'][params.lang === 'en' ? 'en' : 'hi']} – TrendKhabar` }],
  }),
  component: () => <SiteInformationPage page="about-us" />,
})
