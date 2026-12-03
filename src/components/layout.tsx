import { Link, getRouteApi, useLocation, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { sitePages } from '#/lib/site-pages'
import { t, todayLabel } from '#/lib/format'
import type { ArticleCard, Category, Lang } from '#/lib/types'

function otherLangPath(pathname: string, lang: Lang) {
  const other = lang === 'hi' ? 'en' : 'hi'
  const rest = pathname.replace(/^\/(hi|en)/, '')
  // An article only exists in one language, so switch to the other edition's home.
  return rest.startsWith('/news/') ? `/${other}` : `/${other}${rest}`
}

export function SiteHeader({ lang, categories }: { lang: Lang; categories: Category[] }) {
  const s = t(lang)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const nav = categories.filter((c) => c.showInNav)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!q.trim()) return
    setSearchOpen(false)
    navigate({ to: '/$lang/search', params: { lang }, search: { q: q.trim() } })
  }

  return (
    <header>
      <div className="bg-navy-dark text-white/85">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 text-xs sm:text-sm">
          <span>{todayLabel(lang)}</span>
          <a
            href={otherLangPath(pathname, lang)}
            className="rounded border border-white/30 px-2.5 py-0.5 font-semibold text-white hover:bg-white/10"
            hrefLang={lang === 'hi' ? 'en' : 'hi'}
          >
            {s.switchTo}
          </a>
        </div>
      </div>

      <div className="bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/$lang" params={{ lang }} aria-label="TrendKhabar home" className="min-w-0">
            <img
              src="/brand/banner.png"
              alt="TrendKhabar.com"
              className="h-auto w-48 max-w-full sm:w-72"
              width={900}
              height={207}
            />
          </Link>
          <form onSubmit={submit} className="hidden w-full max-w-sm md:block" role="search">
            <label className="flex items-center rounded-full border border-line bg-paper px-4 focus-within:border-brand">
              <SearchIcon />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={s.searchPlaceholder}
                className="w-full bg-transparent px-2 py-2 outline-none"
                aria-label={s.search}
              />
            </label>
          </form>
          <button
            type="button"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((v) => !v)}
            className="grid size-11 shrink-0 place-items-center rounded-full text-navy hover:bg-paper md:hidden"
            aria-label={s.search}
          >
            <SearchIcon />
          </button>
        </div>
        {searchOpen && (
          <form onSubmit={submit} className="px-4 pb-3 md:hidden" role="search">
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={s.searchPlaceholder}
              className="w-full rounded-full border border-line bg-paper px-4 py-2 outline-none focus:border-brand"
              aria-label={s.search}
            />
          </form>
        )}
      </div>

      <nav className="sticky top-0 z-30 bg-brand shadow-md">
        <div className="no-scrollbar mx-auto flex max-w-7xl overflow-x-auto px-2">
          <NavItem to="/$lang" params={{ lang }} exact>
            {s.home}
          </NavItem>
          {nav.map((c) => (
            <NavItem key={c.id} to="/$lang/category/$slug" params={{ lang, slug: c.slug }}>
              {lang === 'hi' ? c.nameHi : c.nameEn}
            </NavItem>
          ))}
        </div>
      </nav>
    </header>
  )
}

function NavItem({
  children,
  exact,
  ...link
}: {
  children: React.ReactNode
  exact?: boolean
  to: '/$lang' | '/$lang/category/$slug'
  params: Record<string, string>
}) {
  return (
    <Link
      {...(link as any)}
      activeOptions={{ exact }}
      className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap px-3.5 py-2.5 text-[0.95rem] font-bold text-white/90 hover:bg-brand-dark hover:text-white"
      activeProps={{ className: 'bg-brand-dark text-white' }}
    >
      {children}
    </Link>
  )
}

export function BreakingTicker({ lang, stories }: { lang: Lang; stories: ArticleCard[] }) {
  if (!stories.length) return null
  const loop = [...stories, ...stories]
  return (
    <div className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-7xl items-stretch">
        <div className="flex shrink-0 items-center gap-2 bg-navy px-3 py-2 text-sm font-extrabold uppercase text-white sm:px-4">
          <span className="live-dot h-2 w-2 rounded-full bg-brand" />
          {t(lang).breaking}
        </div>
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div
            className="ticker-track flex w-max items-center py-2"
            style={{ ['--ticker-duration' as string]: `${Math.max(20, stories.length * 9)}s` }}
          >
            {loop.map((s, i) => (
              <Link
                key={`${s.id}-${i}`}
                to="/$lang/news/$slug"
                params={{ lang, slug: s.slug }}
                className="flex items-center whitespace-nowrap px-4 text-[0.95rem] font-semibold hover:text-brand"
                aria-hidden={i >= stories.length}
                tabIndex={i >= stories.length ? -1 : undefined}
              >
                <span className="mr-4 text-brand">■</span>
                {s.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const rootApi = getRouteApi('__root__')

const SOCIAL = [
  { key: 'facebook_url', label: 'Facebook', short: 'f' },
  { key: 'x_url', label: 'X', short: '𝕏' },
  { key: 'youtube_url', label: 'YouTube', short: '▶' },
  { key: 'instagram_url', label: 'Instagram', short: '◎' },
] as const

export function SiteFooter({ lang, categories }: { lang: Lang; categories: Category[] }) {
  const s = t(lang)
  const settings = rootApi.useLoaderData()
  const social = SOCIAL.filter((x) => settings?.[x.key])
  return (
    <footer className="mt-12 bg-navy-dark text-white/80">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[1.2fr_2fr]">
        <div>
          <img src="/brand/logo-round.png" alt="TrendKhabar" className="h-24 w-24 rounded-full" />
          <p className="mt-3 text-lg font-bold text-white">TrendKhabar.com</p>
          <p className="text-sm">{s.tagline}</p>
          {social.length > 0 && (
            <div className="mt-4 flex gap-2">
              {social.map((x) => (
                <a
                  key={x.key}
                  href={settings[x.key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={x.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 font-bold text-white hover:bg-brand"
                >
                  {x.short}
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 className="mb-3 font-bold uppercase tracking-wide text-white">{s.categories}</h3>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  to="/$lang/category/$slug"
                  params={{ lang, slug: c.slug }}
                  className="hover:text-white hover:underline"
                >
                  {lang === 'hi' ? c.nameHi : c.nameEn}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs">
          <span>
            © {new Date().getFullYear()} TrendKhabar.com · {s.rights}
          </span>
          <nav aria-label={lang === 'hi' ? 'साइट की जानकारी' : 'Site information'} className="flex flex-wrap gap-4">
            {Object.entries(sitePages).map(([slug, label]) => (
              <a key={slug} href={`/${lang}/${slug}`} className="hover:text-white hover:underline">{label[lang]}</a>
            ))}
          </nav>
          <span className="flex gap-3">
            <a href="/hi" className="hover:text-white">
              हिंदी
            </a>
            <a href="/en" className="hover:text-white">
              English
            </a>
          </span>
        </div>
      </div>
    </footer>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}
