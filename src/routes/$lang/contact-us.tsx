import { createFileRoute } from '@tanstack/react-router'
import { SiteInformationPage } from '#/components/SitePage'
import { sitePages } from '#/lib/site-pages'

export const Route = createFileRoute('/$lang/contact-us')({
  head: ({ params }) => ({
    meta: [{ title: `${sitePages['contact-us'][params.lang === 'en' ? 'en' : 'hi']} – TrendKhabar` }],
  }),
  component: () => <SiteInformationPage page="contact-us" />,
})
