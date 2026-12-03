import { sitePageCopy } from '#/content/site-pages'
import { Link, getRouteApi } from '@tanstack/react-router'
import { sitePages, type SitePage } from '#/lib/site-pages'

const languageRoute = getRouteApi('/$lang')
const root = getRouteApi('__root__')

export function SiteInformationPage({ page }: { page: SitePage }) {
  const { lang } = languageRoute.useRouteContext()
  const email = root.useLoaderData()?.contact_email
  return (
    <article className="mx-auto max-w-3xl rounded-lg bg-white p-6 shadow-sm sm:p-10">
      <h1 className="text-3xl font-extrabold text-navy">{sitePages[page][lang]}</h1>
      {sitePageCopy[page][lang].map((paragraph) => <p key={paragraph} className="mt-5 leading-relaxed">{paragraph}</p>)}
      <div className="mt-6">
        {page !== 'contact-us' ? (
          <Link to="/$lang/contact-us" params={{ lang }} className="font-bold text-brand underline">{sitePages['contact-us'][lang]}</Link>
        ) : email ? (
          <a className="break-all font-bold text-brand underline" href={`mailto:${email}`}>{email}</a>
        ) : (
          <p>{lang === 'hi' ? 'संपादकीय टीम का ईमेल पता अभी उपलब्ध नहीं है।' : 'A newsroom email address is currently unavailable.'}</p>
        )}
      </div>
    </article>
  )
}
