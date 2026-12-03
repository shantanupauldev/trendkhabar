import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ScoreBadge } from '#/components/admin/SeoPanel'
import { Button, Card, Field, Notice, Spinner, inputCls, useAdmin, useLoad } from '#/components/admin/ui'
import { getToken } from '#/lib/auth-client'
import { adminSaveSettings, adminSeoOverview, adminSettings } from '#/server/admin/settings'

export const Route = createFileRoute('/admin/_panel/seo')({ component: SeoPage })

const TOOLS = [
  { label: 'Sitemap', href: '/sitemap.xml', hint: 'All stories, categories and images' },
  { label: 'Google News sitemap', href: '/news-sitemap.xml', hint: 'Stories from the last 48 hours' },
  { label: 'robots.txt', href: '/robots.txt', hint: 'Crawler rules and sitemap links' },
  { label: 'RSS (हिंदी)', href: '/rss.xml?lang=hi', hint: 'Latest 50 Hindi stories' },
  { label: 'RSS (English)', href: '/rss.xml?lang=en', hint: 'Latest 50 English stories' },
]

function SeoPage() {
  const me = useAdmin()
  const { data, error, loading } = useLoad(
    async () => adminSeoOverview({ data: { token: await getToken() } }),
    [],
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">SEO</h1>
        <p className="text-sm text-slate-500">
          Every story gets a live SEO score in the editor. This page shows how the whole site is doing.
        </p>
      </div>

      {error && <Notice kind="error">{error}</Notice>}
      {loading && !data ? (
        <Spinner />
      ) : (
        data && (
          <>
            <div className="grid gap-4 lg:grid-cols-[auto_1fr]">
              <Card className="flex items-center gap-4">
                <ScoreBadge score={data.summary.avg_score} size="lg" />
                <div>
                  <div className="text-sm font-semibold text-slate-500">Average SEO score</div>
                  <div className="text-sm text-slate-600">{data.summary.total} published stories</div>
                </div>
              </Card>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Stat label="Good (80+)" value={data.summary.good} tone="text-emerald-600" />
                <Stat label="Needs work" value={data.summary.ok} tone="text-amber-600" />
                <Stat label="Poor (<50)" value={data.summary.poor} tone="text-red-600" />
                <Stat label="Hidden (noindex)" value={data.summary.noindex} tone="text-slate-700" />
                <Stat label="No focus keyword" value={data.summary.no_keyword} tone="text-slate-700" />
                <Stat label="No description" value={data.summary.no_description} tone="text-slate-700" />
                <Stat label="No image" value={data.summary.no_image} tone="text-slate-700" />
              </div>
            </div>

            <Card className="!p-0">
              <h2 className="border-b border-slate-200 px-5 py-3 font-bold text-slate-800">
                Stories to improve (lowest score first)
              </h2>
              {data.worst.length ? (
                <ul className="divide-y divide-slate-100">
                  {data.worst.map((a) => (
                    <li key={a.id} className="flex items-center gap-3 px-5 py-3">
                      <ScoreBadge score={a.seoScore} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold text-slate-900">{a.title}</div>
                        <div className="text-xs text-slate-500">
                          {a.lang === 'hi' ? 'हिंदी' : 'English'} ·{' '}
                          {a.focusKeyword ? `Keyword: ${a.focusKeyword}` : 'No focus keyword'}
                        </div>
                      </div>
                      <Link
                        to="/admin/articles/$id"
                        params={{ id: String(a.id) }}
                        className="rounded-md bg-navy px-3 py-1.5 text-sm font-semibold text-white hover:bg-navy-dark"
                      >
                        Fix
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-8 text-center text-slate-500">No published stories yet.</p>
              )}
            </Card>
          </>
        )
      )}

      <Card>
        <h2 className="mb-3 font-bold text-slate-800">Sitemaps & feeds</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <a
              key={t.href}
              href={t.href}
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-slate-200 p-3 hover:border-brand"
            >
              <div className="font-semibold text-slate-900">{t.label} ↗</div>
              <div className="text-xs text-slate-500">{t.hint}</div>
            </a>
          ))}
        </div>
        <p className="mt-3 text-sm text-slate-600">
          Submit <code className="rounded bg-slate-100 px-1">https://trendkhabar.com/sitemap.xml</code> and{' '}
          <code className="rounded bg-slate-100 px-1">https://trendkhabar.com/news-sitemap.xml</code> in{' '}
          <a className="font-semibold text-brand underline" href="https://search.google.com/search-console" target="_blank" rel="noreferrer">
            Google Search Console
          </a>{' '}
          and{' '}
          <a className="font-semibold text-brand underline" href="https://www.bing.com/webmasters" target="_blank" rel="noreferrer">
            Bing Webmaster Tools
          </a>
          .
        </p>
      </Card>

      {me.role === 'admin' && <SiteSettings />}
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <Card className="!p-4">
      <div className="text-xs font-semibold uppercase text-slate-500">{label}</div>
      <div className={`mt-1 text-2xl font-extrabold ${tone}`}>{value}</div>
    </Card>
  )
}

const FIELDS: { key: string; label: string; hint?: string; long?: boolean; lang?: string }[] = [
  { key: 'site_title_hi', label: 'Home page title (हिंदी)', lang: 'hi' },
  { key: 'site_title_en', label: 'Home page title (English)' },
  { key: 'site_description_hi', label: 'Home page meta description (हिंदी)', long: true, lang: 'hi' },
  { key: 'site_description_en', label: 'Home page meta description (English)', long: true },
  { key: 'google_site_verification', label: 'Google Search Console verification code', hint: 'Only the content="…" value of the HTML tag.' },
  { key: 'bing_site_verification', label: 'Bing verification code', hint: 'The content value of the msvalidate.01 tag.' },
  { key: 'ga_measurement_id', label: 'Google Analytics 4 measurement ID', hint: 'Looks like G-XXXXXXXXXX.' },
  { key: 'contact_email', label: 'Public newsroom email', hint: 'Shown on the Contact Us page.' },
  { key: 'facebook_url', label: 'Facebook page URL' },
  { key: 'x_url', label: 'X (Twitter) URL' },
  { key: 'youtube_url', label: 'YouTube channel URL' },
  { key: 'instagram_url', label: 'Instagram URL' },
]

function SiteSettings() {
  const { data, error } = useLoad(async () => adminSettings({ data: { token: await getToken() } }), [])
  const [values, setValues] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState<string>()
  const [saveError, setSaveError] = useState<string>()
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (data) setValues(data)
  }, [data])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setSaved(undefined)
    setSaveError(undefined)
    try {
      await adminSaveSettings({ data: { token: await getToken(), values } })
      setSaved('Settings saved. They apply to the live site within a few minutes.')
    } catch (err) {
      setSaveError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <h2 className="mb-1 font-bold text-slate-800">Site SEO settings</h2>
      <p className="mb-4 text-sm text-slate-500">Titles, verification codes, analytics and social profiles.</p>
      {error && <Notice kind="error">{error}</Notice>}
      <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
        {FIELDS.map((f) => (
          <div key={f.key} className={f.long ? 'md:col-span-2' : ''}>
            <Field label={f.label} hint={f.hint}>
              {f.long ? (
                <textarea
                  className={inputCls}
                  rows={2}
                  lang={f.lang}
                  value={values[f.key] ?? ''}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                />
              ) : (
                <input
                  className={inputCls}
                  lang={f.lang}
                  value={values[f.key] ?? ''}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                />
              )}
            </Field>
          </div>
        ))}
        <div className="flex items-center gap-3 md:col-span-2">
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save settings'}
          </Button>
          {saved && <span className="text-sm font-medium text-emerald-700">{saved}</span>}
          {saveError && <span className="text-sm font-medium text-red-700">{saveError}</span>}
        </div>
      </form>
    </Card>
  )
}
