import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button, Card, Field, Notice, Spinner, inputCls, useAdmin, useLoad } from '#/components/admin/ui'
import { type StaffRole, adminApi, getToken, unwrap } from '#/lib/auth-client'
import { formatDate } from '#/lib/format'
import { adminUsers } from '#/server/admin/staff'

export const Route = createFileRoute('/admin/_panel/users')({ component: Users })

const ROLES: { value: StaffRole; label: string; hint: string }[] = [
  { value: 'admin', label: 'Admin', hint: 'Everything, including users, categories and site SEO settings' },
  { value: 'editor', label: 'Editor', hint: 'Write, edit, publish and delete articles' },
  { value: 'user', label: 'No access', hint: 'Can sign in but cannot open the newsroom' },
]

function generatePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%'
  const bytes = crypto.getRandomValues(new Uint8Array(14))
  return Array.from(bytes, (b) => chars[b % chars.length]).join('')
}

function Users() {
  const me = useAdmin()
  const { data, error, loading, reload } = useLoad(
    async () => adminUsers({ data: { token: await getToken() } }),
    [],
  )
  const [adding, setAdding] = useState(false)
  const [notice, setNotice] = useState<{ kind: 'error' | 'success'; text: string }>()

  if (me.role !== 'admin') return <Notice kind="error">Only admins can manage users.</Notice>

  const run = async (fn: () => Promise<unknown>, success: string) => {
    setNotice(undefined)
    try {
      await fn()
      setNotice({ kind: 'success', text: success })
      reload()
    } catch (e) {
      setNotice({ kind: 'error', text: (e as Error).message })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Users</h1>
          <p className="text-sm text-slate-500">
            Public sign-up is turned off. Only admins can add people here.
          </p>
        </div>
        <Button onClick={() => setAdding((v) => !v)}>{adding ? 'Close' : '+ Add user'}</Button>
      </div>

      {adding && (
        <AddUser
          onDone={(email, password) => {
            setAdding(false)
            setNotice({
              kind: 'success',
              text: `Account created for ${email}. Share this password with them securely: ${password}`,
            })
            reload()
          }}
        />
      )}
      {notice && <Notice kind={notice.kind}>{notice.text}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}

      {loading && !data ? (
        <Spinner />
      ) : (
        <Card className="!p-0 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Last login</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.users.map((u) => {
                const self = u.id === data.meId
                return (
                  <tr key={u.id} className={u.banned ? 'bg-red-50/50' : ''}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {u.name} {self && <span className="text-xs font-normal text-slate-500">(you)</span>}
                      </div>
                      <div className="text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        className={`${inputCls} !w-auto !py-1`}
                        value={ROLES.some((r) => r.value === u.role) ? u.role : 'user'}
                        disabled={self}
                        title={self ? 'You cannot change your own role' : undefined}
                        onChange={(e) =>
                          run(
                            () => unwrap(adminApi.setRole({ userId: u.id, role: e.target.value as StaffRole })),
                            `${u.email} is now ${e.target.value === 'user' ? 'without access' : e.target.value}.`,
                          )
                        }
                      >
                        {ROLES.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      {u.banned ? (
                        <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-bold text-red-800">Blocked</span>
                      ) : (
                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">Active</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(u.createdAt, 'en')}</td>
                    <td className="px-4 py-3 text-slate-600">{u.lastLogin ? formatDate(u.lastLogin, 'en') : '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          className="!px-2.5 !py-1"
                          onClick={() => {
                            const pw = prompt(`New password for ${u.email} (min 8 characters):`, generatePassword())
                            if (!pw) return
                            if (pw.length < 8) return setNotice({ kind: 'error', text: 'Password must be at least 8 characters.' })
                            run(
                              () => unwrap(adminApi.setUserPassword({ userId: u.id, newPassword: pw })),
                              `Password for ${u.email} changed to: ${pw}`,
                            )
                          }}
                        >
                          Reset password
                        </Button>
                        {!self && (
                          <Button
                            variant="ghost"
                            className="!px-2.5 !py-1"
                            onClick={() =>
                              u.banned
                                ? run(() => unwrap(adminApi.unbanUser({ userId: u.id })), `${u.email} unblocked.`)
                                : confirm(`Block ${u.email}? They will be signed out and cannot sign in.`) &&
                                  run(() => unwrap(adminApi.banUser({ userId: u.id })), `${u.email} blocked.`)
                            }
                          >
                            {u.banned ? 'Unblock' : 'Block'}
                          </Button>
                        )}
                        {!self && (
                          <Button
                            variant="danger"
                            className="!px-2.5 !py-1"
                            onClick={() =>
                              confirm(`Delete ${u.email} permanently? Their articles stay published.`) &&
                              run(() => unwrap(adminApi.removeUser({ userId: u.id })), `${u.email} deleted.`)
                            }
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>
      )}

      <Card>
        <h2 className="mb-2 font-bold text-slate-800">Roles</h2>
        <ul className="space-y-1 text-sm text-slate-600">
          {ROLES.map((r) => (
            <li key={r.value}>
              <b className="text-slate-800">{r.label}:</b> {r.hint}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

function AddUser({ onDone }: { onDone: (email: string, password: string) => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState(generatePassword)
  const [role, setRole] = useState<StaffRole>('editor')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(undefined)
    try {
      await unwrap(adminApi.createUser({ name, email, password, role }))
      onDone(email, password)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
        <Field label="Full name">
          <input className={inputCls} required value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Email">
          <input className={inputCls} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password">
          <div className="flex gap-1">
            <input
              className={`${inputCls} font-mono`}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button variant="ghost" className="!px-2" title="Generate" onClick={() => setPassword(generatePassword())}>
              ↻
            </Button>
          </div>
        </Field>
        <Field label="Role">
          <select className={inputCls} value={role} onChange={(e) => setRole(e.target.value as StaffRole)}>
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2 lg:col-span-4 flex items-center gap-3">
          <Button type="submit" disabled={busy}>
            {busy ? 'Creating…' : 'Create user'}
          </Button>
          {error && <span className="text-sm font-medium text-red-700">{error}</span>}
        </div>
      </form>
    </Card>
  )
}
