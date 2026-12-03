import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { ScoreBadge } from '#/components/admin/SeoPanel'
import { Button, Card, Notice, Spinner, inputCls, useLoad } from '#/components/admin/ui'
import { getToken } from '#/lib/auth-client'
import { formatDate } from '#/lib/format'
import { adminDashboard, adminDeleteArticle } from '#/server/admin/articles'

export const Route = createFileRoute('/admin/_panel/')({ component: Dashboard })

function Dashboard() {
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [lang, setLang] = useState<'all' | 'hi' | 'en'>('all')
  const [status, setStatus] = useState<'all' | 'draft' | 'published'>('all')
  const { data, error, loading, reload } = useLoad(
    async () => adminDashboard({ data: { token: await getToken(), q: search, lang, status } }),
    [search, lang, status],
  )

  const remove = async (id: number, title: string) => {
    if (!confirm(`Delete “${title}”? This cannot be undone.`)) return
    await adminDeleteArticle({ data: { token: await getToken(), id } })
    reload()
  }

  const stats = data?.stats
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy">Dashboard</h1>
        <Link
          to="/admin/articles/new"
          className="rounded-md bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-brand-dark"
        >
          + New article
        </Link>
      </div>

      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
          {[
            ['Total', stats.total],
            ['Published', stats.published],
            ['Drafts', stats.drafts],
            ['Hindi', stats.hindi],
            ['English', stats.english],
            ['Total reads', stats.views],
            ['Avg SEO score', stats.avg_seo],
          ].map(([label, value]) => (
            <Card key={label} className="!p-4">
              <div className="text-xs font-semibold uppercase text-slate-500">{label}</div>
              <div className="mt-1 text-2xl font-extrabold text-navy">
                {Number(value).toLocaleString('en-IN')}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card className="!p-0">
        <div className="flex flex-wrap gap-2 border-b border-slate-200 p-4">
          <form
            className="min-w-48 flex-1"
            onSubmit={(e) => {
              e.preventDefault()
              setSearch(q)
            }}
          >
            <input
              className={inputCls}
              placeholder="Search titles…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </form>
          <select className={`${inputCls} !w-auto`} value={lang} onChange={(e) => setLang(e.target.value as typeof lang)}>
            <option value="all">All languages</option>
            <option value="hi">Hindi</option>
            <option value="en">English</option>
          </select>
          <select className={`${inputCls} !w-auto`} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
        </div>

        {error && (
          <div className="p-4">
            <Notice kind="error">{error}</Notice>
          </div>
        )}
        {loading && !data ? (
          <Spinner />
        ) : data?.articles.length ? (
          <ul className="divide-y divide-slate-100">
            {data.articles.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
                <div className="h-14 w-20 shrink-0 overflow-hidden rounded bg-slate-200">
                  {a.imageUrl && <img src={a.imageUrl} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    to="/admin/articles/$id"
                    params={{ id: String(a.id) }}
                    className="line-clamp-2 font-bold text-slate-900 hover:text-brand"
                  >
                    {a.title}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span title="SEO score">
                      <ScoreBadge score={a.seoScore} />
                    </span>
                    <Badge tone={a.status === 'published' ? 'green' : 'amber'}>{a.status}</Badge>
                    <Badge tone="slate">{a.lang === 'hi' ? 'हिंदी' : 'English'}</Badge>
                    {a.isBreaking && <Badge tone="red">Breaking</Badge>}
                    {a.isFeatured && <Badge tone="blue">Featured</Badge>}
                    {a.isTrending && <Badge tone="blue">Trending</Badge>}
                    {a.categoryName && <span>{a.categoryName}</span>}
                    <span>· {a.views} reads</span>
                    {a.publishedAt && <span>· {formatDate(a.publishedAt, 'en')}</span>}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  {a.status === 'published' && (
                    <a
                      href={`/${a.lang}/news/${a.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-semibold hover:bg-slate-50"
                    >
                      View
                    </a>
                  )}
                  <Link
                    to="/admin/articles/$id"
                    params={{ id: String(a.id) }}
                    className="rounded-md bg-navy px-3 py-1.5 text-sm font-semibold text-white hover:bg-navy-dark"
                  >
                    Edit
                  </Link>
                  <Button variant="danger" className="!px-3 !py-1.5" onClick={() => remove(a.id, a.title)}>
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-10 text-center text-slate-500">
            No articles yet.{' '}
            <Link to="/admin/articles/new" className="font-bold text-brand hover:underline">
              Write your first story →
            </Link>
          </div>
        )}
      </Card>
    </div>
  )
}

function Badge({ tone, children }: { tone: 'green' | 'amber' | 'red' | 'blue' | 'slate'; children: React.ReactNode }) {
  const cls = {
    green: 'bg-emerald-100 text-emerald-800',
    amber: 'bg-amber-100 text-amber-800',
    red: 'bg-red-100 text-red-800',
    blue: 'bg-blue-100 text-blue-800',
    slate: 'bg-slate-100 text-slate-700',
  }[tone]
  return <span className={`rounded px-1.5 py-0.5 font-semibold capitalize ${cls}`}>{children}</span>
}
