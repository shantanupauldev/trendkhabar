import { useRouterState } from '@tanstack/react-router'

function ErrorPage({ status }: { status: 404 | 500 }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const english = /^\/(en|admin)(\/|$)/.test(pathname)
  const missing = status === 404
  const title = missing
    ? english ? 'Page not found' : 'पेज नहीं मिला'
    : english ? 'Something went wrong' : 'पेज लोड नहीं हो सका'
  const message = missing
    ? english ? 'Check the address or return to the latest news.' : 'पता जाँचें या ताज़ा ख़बरों पर लौटें।'
    : english ? 'Please try loading this page again.' : 'कृपया यह पेज फिर से लोड करें।'

  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <img src="/brand/logo-round.png" alt="TrendKhabar" className="h-24 w-24 rounded-full" />
      <h1 className="mt-6 text-3xl font-extrabold text-navy">{status} · {title}</h1>
      <p className="mt-2 text-muted">{message}</p>
      <div className="mt-6 flex items-center gap-5">
        <a href={english ? '/en' : '/hi'} className="rounded-full bg-brand px-6 py-2.5 font-bold text-white hover:bg-brand-dark">
          {english ? 'Home' : 'होम'}
        </a>
        {!missing && (
          <button type="button" onClick={() => window.location.reload()} className="font-bold text-navy underline">
            {english ? 'Try again' : 'फिर कोशिश करें'}
          </button>
        )}
      </div>
    </section>
  )
}

export function NotFoundPage() {
  return <ErrorPage status={404} />
}

export function ServerErrorPage() {
  return <ErrorPage status={500} />
}
