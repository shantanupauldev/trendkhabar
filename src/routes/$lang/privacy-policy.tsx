import { createFileRoute } from '@tanstack/react-router'
import { SiteInformationPage } from '#/components/SitePage'
import { sitePages } from '#/lib/site-pages'

export const Route = createFileRoute('/$lang/privacy-policy')({
  head: ({ params }) => ({
    meta: [{ title: `${sitePages['privacy-policy'][params.lang === 'en' ? 'en' : 'hi']} – TrendKhabar` }],
  }),
  component: () => <SiteInformationPage page="privacy-policy" />,
})
