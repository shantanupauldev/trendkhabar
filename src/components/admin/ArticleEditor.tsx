import { useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { getToken } from '#/lib/auth-client'
import { slugify } from '#/lib/format'
import { analyzeSeo } from '#/lib/seo'
import type { Article, Lang } from '#/lib/types'
import { adminCategories } from '#/server/admin/categories'
import { adminSaveArticle } from '#/server/admin/articles'
import { adminUpload } from '#/server/admin/media'
import { RichEditor } from './RichEditor'
import { ScoreBadge, SeoPanel } from './SeoPanel'
import { Button, Card, Field, Notice, inputCls, useAdmin, useLoad } from './ui'

type Form = {
  lang: Lang
  title: string
  slug: string
  summary: string
  content: string
  imageKey: string | null
  imageUrl: string | null
  imageCaption: string
  videoUrl: string
  categoryId: number | null
  authorName: string
  tags: string
  isBreaking: boolean
  isFeatured: boolean
  isTrending: boolean
  publishedAt: string
  focusKeyword: string
  seoTitle: string
  metaDescription: string
  noindex: boolean
}

export const SAVED_MESSAGE = {
  published: 'Published! The story is live.',
  draft: 'Draft saved.',
}

// datetime-local works in local time; convert to/from ISO.
const toLocalInput = (iso: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

async function upload(file: File) {
  const fd = new FormData()
  fd.set('token', await getToken())
  fd.set('file', file)
  return adminUpload({ data: fd })
}

const splitTags = (tags: string) =>
  tags
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

export function ArticleEditor({ article, notice }: { article?: Article; notice?: string }) {
  const admin = useAdmin()
  const navigate = useNavigate()
  const categories = useLoad(async () => adminCategories({ data: { token: await getToken() } }), [])
  const [form, setForm] = useState<Form>(() => ({
    lang: article?.lang ?? 'hi',
    title: article?.title ?? '',
    slug: article?.slug ?? '',
    summary: article?.summary ?? '',
    content: article?.content ?? '',
    imageKey: article?.imageKey ?? null,
    imageUrl: article?.imageUrl ?? null,
    imageCaption: article?.imageCaption ?? '',
    videoUrl: article?.videoUrl ?? '',
    categoryId: article?.categoryId ?? null,
    authorName: article?.authorName ?? admin.name ?? 'TrendKhabar Desk',
    tags: article?.tags.join(', ') ?? '',
    isBreaking: article?.isBreaking ?? false,
    isFeatured: article?.isFeatured ?? false,
    isTrending: article?.isTrending ?? false,
    publishedAt: toLocalInput(article?.publishedAt ?? null),
    focusKeyword: article?.focusKeyword ?? '',
    seoTitle: article?.seoTitle ?? '',
    metaDescription: article?.metaDescription ?? '',
    noindex: article?.noindex ?? false,
  }))
  const [slugTouched, setSlugTouched] = useState(Boolean(article))
  const [busy, setBusy] = useState<string>()
  const [error, setError] = useState<string>()
  const [saved, setSaved] = useState<string | undefined>(notice)
  const [status, setStatus] = useState(article?.status)

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setSaved(undefined)
    setForm((f) => ({ ...f, [key]: value }))
  }

  const seo = useMemo(
    () =>
      analyzeSeo({
        focusKeyword: form.focusKeyword,
        title: form.title,
        seoTitle: form.seoTitle,
        metaDescription: form.metaDescription,
        summary: form.summary,
        slug: form.slug,
        html: form.content,
        hasImage: Boolean(form.imageKey || form.videoUrl),
        imageCaption: form.imageCaption,
        tags: splitTags(form.tags),
      }),
    [form],
  )

  const uploadCover = async (file: File | undefined) => {
    if (!file) return
    setBusy('Uploading image…')
    setError(undefined)
    try {
      const { key, url } = await upload(file)
      setForm((f) => ({ ...f, imageKey: key, imageUrl: url }))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(undefined)
    }
  }

  const save = async (next: 'draft' | 'published') => {
    setError(undefined)
    if (form.title.trim().length < 3) {
      setError('Please write a headline (at least 3 characters).')
      return
    }
    setBusy(next === 'published' ? 'Publishing…' : 'Saving…')
    try {
      const result = await adminSaveArticle({
        data: {
          token: await getToken(),
          id: article?.id,
          lang: form.lang,
          title: form.title,
          slug: form.slug,
          summary: form.summary,
          content: form.content,
          imageKey: form.imageKey,
          imageCaption: form.imageCaption,
          videoUrl: form.videoUrl.trim(),
          categoryId: form.categoryId,
          authorName: form.authorName,
          tags: splitTags(form.tags),
          isBreaking: form.isBreaking,
          isFeatured: form.isFeatured,
          isTrending: form.isTrending,
          status: next,
          publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : null,
          focusKeyword: form.focusKeyword,
          seoTitle: form.seoTitle,
          metaDescription: form.metaDescription,
          seoScore: seo.score,
          noindex: form.noindex,
        },
      })
      setForm((f) => ({ ...f, slug: result.slug, publishedAt: toLocalInput(result.publishedAt) }))
      setStatus(next)
      if (!article) {
        navigate({
          to: '/admin/articles/$id',
          params: { id: String(result.id) },
          search: { saved: next },
          replace: true,
        })
        return
      }
      setSaved(SAVED_MESSAGE[next])
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(undefined)
    }
  }

  const isPublished = status === 'published'

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-extrabold text-navy">{article ? 'Edit article' : 'New article'}</h1>
          <span title="SEO score">
            <ScoreBadge score={seo.score} />
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {isPublished && (
            <a
              href={`/${form.lang}/news/${form.slug}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-bold hover:bg-slate-50"
            >
              View live ↗
            </a>
          )}
          <Button variant="ghost" disabled={!!busy} onClick={() => save('draft')}>
            {isPublished ? 'Unpublish (draft)' : 'Save draft'}
          </Button>
          <Button disabled={!!busy} onClick={() => save('published')}>
            {isPublished ? 'Update' : 'Publish'}
          </Button>
        </div>
      </div>

      {busy && <Notice kind="success">{busy}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}
      {saved && <Notice kind="success">{saved}</Notice>}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <Card className="space-y-4">
            <div className="flex gap-2">
              {(['hi', 'en'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => set('lang', l)}
                  className={`rounded-full px-4 py-1.5 text-sm font-bold ${
                    form.lang === l ? 'bg-navy text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {l === 'hi' ? 'हिंदी' : 'English'}
                </button>
              ))}
            </div>
            <Field label="Headline">
              <textarea
                className={`${inputCls} text-xl font-bold`}
                rows={2}
                value={form.title}
                lang={form.lang}
                placeholder={form.lang === 'hi' ? 'ख़बर की हेडलाइन लिखें' : 'Write the headline'}
                onChange={(e) => {
                  const title = e.target.value
                  setForm((f) => ({ ...f, title, slug: slugTouched ? f.slug : slugify(title) }))
                  setSaved(undefined)
                }}
              />
            </Field>
            <Field
              label="URL slug"
              hint={`trendkhabar.com/${form.lang}/news/${form.slug || '…'} · For Hindi stories, type a short English slug with the keyword.`}
            >
              <input
                className={inputCls}
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  set('slug', slugify(e.target.value))
                }}
              />
            </Field>
            <Field label="Summary" hint="Shown under the headline on the article page.">
              <textarea
                className={inputCls}
                rows={2}
                lang={form.lang}
                value={form.summary}
                onChange={(e) => set('summary', e.target.value)}
              />
            </Field>
          </Card>

          <RichEditor
            // Remount when switching language so the editor's lang attribute updates.
            key={form.lang}
            lang={form.lang}
            value={form.content}
            onChange={(html) => set('content', html)}
            onUpload={async (file) => (await upload(file)).url}
          />

          <SeoPanel
            result={seo}
            focusKeyword={form.focusKeyword}
            seoTitle={form.seoTitle}
            metaDescription={form.metaDescription}
            noindex={form.noindex}
            slug={form.slug}
            lang={form.lang}
            title={form.title}
            onChange={(patch) => {
              setSaved(undefined)
              setForm((f) => ({ ...f, ...patch }))
            }}
          />
        </div>

        <div className="space-y-5">
          <Card className="space-y-3">
            <h2 className="font-bold text-slate-800">Featured image</h2>
            <label
              className="flex aspect-video cursor-pointer items-center justify-center overflow-hidden rounded-md border-2 border-dashed border-slate-300 bg-slate-50 text-center text-sm text-slate-500 hover:border-brand"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                uploadCover(e.dataTransfer.files[0])
              }}
            >
              {form.imageUrl ? (
                <img src={form.imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <span>
                  Click or drop an image
                  <br />
                  JPG, PNG, WebP · max 8 MB
                </span>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                className="hidden"
                onChange={(e) => {
                  uploadCover(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </label>
            {form.imageUrl && (
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => setForm((f) => ({ ...f, imageKey: null, imageUrl: null }))}
              >
                Remove image
              </Button>
            )}
            <Field label="Image caption / credit">
              <input className={inputCls} value={form.imageCaption} onChange={(e) => set('imageCaption', e.target.value)} />
            </Field>
          </Card>

          <Card className="space-y-4">
            <Field label="Category">
              <select
                className={inputCls}
                value={form.categoryId ?? ''}
                onChange={(e) => set('categoryId', e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">— No category —</option>
                {categories.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameHi} / {c.nameEn}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tags" hint="Comma separated, e.g. IPL, Virat Kohli">
              <input className={inputCls} value={form.tags} onChange={(e) => set('tags', e.target.value)} />
            </Field>
            <Field label="Author">
              <input className={inputCls} value={form.authorName} onChange={(e) => set('authorName', e.target.value)} />
            </Field>
            <Field label="Top video (YouTube URL, optional)" hint="Shown instead of the featured image.">
              <input
                className={inputCls}
                value={form.videoUrl}
                placeholder="https://youtube.com/watch?v=…"
                onChange={(e) => set('videoUrl', e.target.value)}
              />
            </Field>
            <Field label="Publish time" hint="Leave empty to publish now. A future time schedules the story.">
              <input
                type="datetime-local"
                className={inputCls}
                value={form.publishedAt}
                onChange={(e) => set('publishedAt', e.target.value)}
              />
            </Field>
          </Card>

          <Card className="space-y-3">
            <h2 className="font-bold text-slate-800">Placement</h2>
            <Toggle checked={form.isBreaking} onChange={(v) => set('isBreaking', v)} label="Breaking news" hint="Appears in the red ticker." />
            <Toggle checked={form.isFeatured} onChange={(v) => set('isFeatured', v)} label="Featured" hint="Eligible for the big lead story." />
            <Toggle checked={form.isTrending} onChange={(v) => set('isTrending', v)} label="Trending" hint="Shown in the Trending row." />
          </Card>
        </div>
      </div>
    </div>
  )
}

function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  hint: string
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 accent-[#d9101e]"
      />
      <span>
        <span className="block text-sm font-semibold text-slate-800">{label}</span>
        <span className="block text-xs text-slate-500">{hint}</span>
      </span>
    </label>
  )
}
