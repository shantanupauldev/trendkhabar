import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button, Card, Field, Notice, Spinner, inputCls, useAdmin, useLoad } from '#/components/admin/ui'
import { getToken } from '#/lib/auth-client'
import type { Category } from '#/lib/types'
import { adminCategories, adminDeleteCategory, adminSaveCategory } from '#/server/admin/categories'

export const Route = createFileRoute('/admin/_panel/categories')({ component: Categories })

type Draft = Omit<Category, 'id'> & { id?: number }
const empty: Draft = { slug: '', nameEn: '', nameHi: '', sortOrder: 0, showInNav: true }

function Categories() {
  const me = useAdmin()
  const { data, error, loading, reload } = useLoad(
    async () => adminCategories({ data: { token: await getToken() } }),
    [],
  )
  const [draft, setDraft] = useState<Draft | null>(null)
  const [formError, setFormError] = useState<string>()

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft) return
    setFormError(undefined)
    try {
      await adminSaveCategory({ data: { token: await getToken(), ...draft } })
      setDraft(null)
      reload()
    } catch (err) {
      setFormError((err as Error).message)
    }
  }

  const remove = async (c: Category & { articleCount: number }) => {
    const msg = c.articleCount
      ? `Delete “${c.nameEn}”? Its ${c.articleCount} article(s) will become uncategorised.`
      : `Delete “${c.nameEn}”?`
    if (!confirm(msg)) return
    await adminDeleteCategory({ data: { token: await getToken(), id: c.id } })
    reload()
  }

  if (me.role !== 'admin') return <Notice kind="error">Only admins can manage categories.</Notice>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-navy">Categories</h1>
        <Button onClick={() => setDraft({ ...empty, sortOrder: (data?.length ?? 0) + 1 })}>
          + Add category
        </Button>
      </div>

      {draft && (
        <Card>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
            <Field label="Name (English)">
              <input className={inputCls} required value={draft.nameEn} onChange={(e) => setDraft({ ...draft, nameEn: e.target.value })} />
            </Field>
            <Field label="Name (हिंदी)">
              <input className={inputCls} required lang="hi" value={draft.nameHi} onChange={(e) => setDraft({ ...draft, nameHi: e.target.value })} />
            </Field>
            <Field label="URL slug">
              <input
                className={inputCls}
                required
                placeholder="e.g. cricket"
                value={draft.slug}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
              />
            </Field>
            <Field label="Menu order">
              <input
                type="number"
                className={inputCls}
                value={draft.sortOrder}
                onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })}
              />
            </Field>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  className="accent-[#d9101e]"
                  checked={draft.showInNav}
                  onChange={(e) => setDraft({ ...draft, showInNav: e.target.checked })}
                />
                Show in menu
              </label>
              <div className="flex gap-2">
                <Button type="submit">{draft.id ? 'Update' : 'Add'}</Button>
                <Button variant="ghost" onClick={() => setDraft(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          </form>
          {formError && (
            <div className="mt-3">
              <Notice kind="error">{formError}</Notice>
            </div>
          )}
        </Card>
      )}

      {error && <Notice kind="error">{error}</Notice>}
      {loading && !data ? (
        <Spinner />
      ) : (
        <Card className="overflow-x-auto !p-0">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">English</th>
                <th className="px-4 py-3">हिंदी</th>
                <th className="hidden px-4 py-3 sm:table-cell">Slug</th>
                <th className="hidden px-4 py-3 sm:table-cell">Articles</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.map((c) => (
                <tr key={c.id} className={c.showInNav ? '' : 'text-slate-400'}>
                  <td className="px-4 py-3">{c.sortOrder}</td>
                  <td className="px-4 py-3 font-semibold">{c.nameEn}</td>
                  <td className="px-4 py-3">{c.nameHi}</td>
                  <td className="hidden px-4 py-3 font-mono text-xs sm:table-cell">{c.slug}</td>
                  <td className="hidden px-4 py-3 sm:table-cell">{c.articleCount}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" className="!px-3 !py-1" onClick={() => setDraft(c)}>
                        Edit
                      </Button>
                      <Button variant="danger" className="!px-3 !py-1" onClick={() => remove(c)}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
