import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { z } from 'zod'
import { Button, Field, Notice, Spinner, inputCls } from '#/components/admin/ui'
import { authClient } from '#/lib/auth-client'

export const Route = createFileRoute('/admin/login')({
  validateSearch: z.object({ redirect: z.string().optional() }),
  head: () => ({ meta: [{ title: 'Admin login – TrendKhabar' }] }),
  component: LoginPage,
})

/** Only same-site admin paths are allowed as a post-login redirect. */
const safeRedirect = (to: string | undefined) =>
  to && /^\/admin(\/|$)/.test(to) && !to.startsWith('//') ? to : '/admin'

function LoginPage() {
  const session = authClient.useSession()
  const { redirect } = Route.useSearch()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  const signedIn = Boolean(session.data?.user)
  useEffect(() => {
    if (signedIn) navigate({ href: safeRedirect(redirect), replace: true })
  }, [signedIn, redirect, navigate])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(undefined)
    try {
      const { error } = await authClient.signIn.email({ email, password })
      if (error) {
        setError(
          error.status === 401 || /invalid/i.test(error.message ?? '')
            ? 'Wrong email or password.'
            : error.message || 'Could not sign in.',
        )
      }
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (session.isPending || signedIn) return <Spinner />

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy-dark via-navy to-navy-dark p-4">
      <div className="w-full max-w-md">
        <div className="rounded-xl bg-white p-6 shadow-2xl sm:p-8">
          <img src="/brand/logo-wide.png" alt="TrendKhabar.com" className="mx-auto mb-6 h-12" />
          <h1 className="text-center text-xl font-extrabold text-navy">Newsroom sign in</h1>
          <p className="mt-1 text-center text-sm text-slate-500">For TrendKhabar staff only</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <Field label="Email">
              <input
                className={inputCls}
                type="email"
                required
                autoFocus
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Field label="Password">
              <div className="relative">
                <input
                  className={`${inputCls} pr-16`}
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 px-3 text-xs font-bold text-slate-500 hover:text-navy"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </Field>
            {error && <Notice kind="error">{error}</Notice>}
            <Button type="submit" disabled={busy} className="w-full py-2.5">
              {busy ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
          <p className="mt-5 text-center text-xs text-slate-500">
            Accounts are created by an administrator. Contact your admin if you need access or
            forgot your password.
          </p>
        </div>
        <p className="mt-4 text-center text-sm text-white/60">
          <a href="/hi" className="hover:text-white">
            ← Back to TrendKhabar.com
          </a>
        </p>
      </div>
    </div>
  )
}
