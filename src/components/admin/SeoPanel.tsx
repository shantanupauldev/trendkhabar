import { useState } from 'react'
import { SITE_URL } from '#/lib/format'
import { DESC_RANGE, type SeoCheck, type SeoResult, TITLE_RANGE, scoreTone } from '#/lib/seo'
import { Card, Field, inputCls } from './ui'

export function ScoreBadge({ score, size = 'sm' }: { score: number; size?: 'sm' | 'lg' }) {
  const tone = scoreTone(score)
  if (size === 'sm') {
    return (
      <span className={`inline-flex min-w-11 justify-center rounded-full px-2 py-0.5 text-xs font-extrabold ${tone.className}`}>
        {score}/100
      </span>
    )
  }
  const r = 30
  const c = 2 * Math.PI * r
  return (
    <div className="relative h-20 w-20 shrink-0">
      <svg viewBox="0 0 72 72" className="h-20 w-20 -rotate-90" aria-hidden="true">
        <circle cx="36" cy="36" r={r} fill="none" stroke="#e5e7eb" strokeWidth="7" />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * c} ${c}`}
          className={`${tone.text} transition-all duration-500`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-xl font-extrabold ${tone.text}`}>{score}</span>
        <span className="-mt-1 text-[10px] text-slate-500">/ 100</span>
      </div>
    </div>
  )
}

function Counter({ value, range }: { value: number; range: readonly [number, number] }) {
  const ok = value >= range[0] && value <= range[1]
  const pct = Math.min(100, (value / range[1]) * 100)
  return (
    <span className="mt-1 flex items-center gap-2 text-xs">
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
        <span
          className={`block h-full rounded-full ${ok ? 'bg-emerald-500' : value > range[1] ? 'bg-red-500' : 'bg-amber-500'}`}
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className={ok ? 'text-emerald-700' : 'text-slate-500'}>
        {value} / {range[0]}–{range[1]}
      </span>
    </span>
  )
}

export function SeoPanel({
  result,
  focusKeyword,
  seoTitle,
  metaDescription,
  noindex,
  slug,
  lang,
  title,
  onChange,
}: {
  result: SeoResult
  focusKeyword: string
  seoTitle: string
  metaDescription: string
  noindex: boolean
  slug: string
  lang: string
  title: string
  onChange: (patch: Partial<{ focusKeyword: string; seoTitle: string; metaDescription: string; noindex: boolean }>) => void
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({ 'Basic SEO': true })
  const groups = ['Basic SEO', 'Additional', 'Title Readability', 'Content Readability'] as const
  const tone = scoreTone(result.score)

  return (
    <Card className="space-y-5">
      <div className="flex items-center gap-4">
        <ScoreBadge score={result.score} size="lg" />
        <div>
          <h2 className="text-lg font-extrabold text-navy">SEO Rank Checker</h2>
          <p className="text-sm text-slate-600">
            <b className={tone.text}>{tone.label}.</b> {result.checks.filter((c) => !c.ok).length} improvements
            suggested · {result.words} words
          </p>
        </div>
      </div>

      <Field label="Focus keyword" hint="The main search phrase people will type to find this story, e.g. “IPL 2026 final”.">
        <input
          className={inputCls}
          lang={lang}
          value={focusKeyword}
          placeholder={lang === 'hi' ? 'जैसे: आईपीएल फाइनल' : 'e.g. IPL final'}
          onChange={(e) => onChange({ focusKeyword: e.target.value })}
        />
      </Field>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Google preview</div>
        <div className="flex items-center gap-2 text-sm">
          <img src="/brand/favicon.png" alt="" className="h-7 w-7 rounded-full border border-slate-200" />
          <div className="leading-tight">
            <div className="text-[#202124]">TrendKhabar</div>
            <div className="text-xs text-[#4d5156]">
              {SITE_URL.replace('https://', '')} › {lang} › news › {slug || '…'}
            </div>
          </div>
        </div>
        <div className="mt-1.5 line-clamp-1 text-xl text-[#1a0dab]">
          {(result.effectiveTitle || title || 'Your SEO title').slice(0, 70)}
          {result.effectiveTitle.length > 70 ? '…' : ''} – TrendKhabar
        </div>
        <div className="line-clamp-2 text-sm text-[#4d5156]">
          {result.effectiveDescription || 'Write a meta description so Google shows a strong snippet for this story.'}
        </div>
      </div>

      <Field label="SEO title" hint="Leave empty to use the headline.">
        <input
          className={inputCls}
          lang={lang}
          value={seoTitle}
          placeholder={title}
          onChange={(e) => onChange({ seoTitle: e.target.value })}
        />
        <Counter value={result.effectiveTitle.length} range={TITLE_RANGE} />
      </Field>
      <Field label="Meta description" hint="Leave empty to use the summary.">
        <textarea
          className={inputCls}
          rows={3}
          lang={lang}
          value={metaDescription}
          onChange={(e) => onChange({ metaDescription: e.target.value })}
        />
        <Counter value={result.effectiveDescription.length} range={DESC_RANGE} />
      </Field>

      <div className="space-y-2">
        {groups.map((g) => {
          const items = result.checks.filter((c) => c.group === g)
          if (!items.length) return null
          const failed = items.filter((c) => !c.ok).length
          return (
            <div key={g} className="rounded-md border border-slate-200">
              <button
                type="button"
                className="flex w-full items-center justify-between px-3 py-2 text-left text-sm font-bold text-slate-800"
                onClick={() => setOpen((o) => ({ ...o, [g]: !o[g] }))}
                aria-expanded={!!open[g]}
              >
                <span>{g}</span>
                <span className="flex items-center gap-2">
                  {failed ? (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">✕ {failed} {failed === 1 ? 'error' : 'errors'}</span>
                  ) : (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700">✓ All good</span>
                  )}
                  <span className="text-slate-400">{open[g] ? '▾' : '▸'}</span>
                </span>
              </button>
              {open[g] && (
                <ul className="space-y-1.5 border-t border-slate-100 px-3 py-2">
                  {items.map((c) => (
                    <CheckRow key={c.id} check={c} />
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={noindex}
          onChange={(e) => onChange({ noindex: e.target.checked })}
          className="mt-0.5 h-4 w-4 accent-[#d9101e]"
        />
        <span>
          <span className="block font-semibold text-slate-800">Hide from Google (noindex)</span>
          <span className="block text-xs text-slate-500">
            Keeps this story out of search results and sitemaps.
          </span>
        </span>
      </label>
    </Card>
  )
}

function CheckRow({ check }: { check: SeoCheck }) {
  return (
    <li className="flex items-start gap-2 text-sm">
      <span
        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${
          check.ok ? 'bg-emerald-500' : check.points > 0 ? 'bg-amber-500' : 'bg-red-500'
        }`}
        aria-hidden="true"
      >
        {check.ok ? '✓' : '!'}
      </span>
      <span className={check.ok ? 'text-slate-600' : 'text-slate-800'}>{check.message}</span>
    </li>
  )
}
