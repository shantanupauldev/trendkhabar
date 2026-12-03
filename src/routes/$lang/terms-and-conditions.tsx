import { createFileRoute } from '@tanstack/react-router'
import { SiteInformationPage } from '#/components/SitePage'
import { sitePages } from '#/lib/site-pages'

export const Route = createFileRoute('/$lang/terms-and-conditions')({
  head: ({ params }) => ({
    meta: [{ title: `${sitePages['terms-and-conditions'][params.lang === 'en' ? 'en' : 'hi']} – TrendKhabar` }],
  }),
  component: () => <SiteInformationPage page="terms-and-conditions" />,
})
