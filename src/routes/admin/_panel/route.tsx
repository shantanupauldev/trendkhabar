import { Link, Outlet, createFileRoute, useLocation, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { AdminContext, Button, Notice, Spinner } from '#/components/admin/ui'
import type { Staff } from '#/components/admin/ui'
import { authClient, getToken } from '#/lib/auth-client'
import { adminMe } from '#/server/admin/staff'

export const Route = createFileRoute('/admin/_panel')({ component: AdminPanel })

type Check = { state: 'checking' } | { state: 'ok'; staff: Staff } | { state: 'denied'; error: string }

function AdminPanel() {
  const session = authClient.useSession()
  const navigate = useNavigate()
  const { href } = useLocation()
  const [check, setCheck] = useState<Check>({ state: 'checking' })
  const userId = session.data?.user?.id
  const signedOut = !session.isPending && !userId

  // Remember the page the user asked for; don't re-run on later location changes,
  // or the redirect param would keep nesting while this layout unmounts.
  const requested = useRef(href)
  useEffect(() => {
    if (signedOut) {
      navigate({ to: '/admin/login', search: { redirect: requested.current }, replace: true })
    }
  }, [signedOut, navigate])

  useEffect(() => {
    if (!userId) return
    setCheck({ state: 'checking' })
    getToken()
      .then((token) => adminMe({ data: { token } }))
      .then((r) => setCheck(r.ok ? { state: 'ok', staff: r.staff } : { state: 'denied', error: r.error }))
      .catch((e: Error) => setCheck({ state: 'denied', error: e.message }))
  }, [userId])

  const signOut = async () => {
    await authClient.signOut()
    navigate({ to: '/admin/login', replace: true })
  }

  if (!userId || check.state === 'checking') return <Spinner />
  if (check.state === 'denied') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
        <div className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow">
          <Notice kind="error">
            {check.error === 'Forbidden'
              ? `${session.data?.user?.email} does not have newsroom access. Ask an admin to give you the Admin or Editor role.`
              : check.error}
          </Notice>
          <Button variant="ghost" className="w-full" onClick={signOut}>
            Sign out
          </Button>
        </div>
      </div>
    )
  }

  const { staff } = check
  const isAdmin = staff.role === 'admin'

  return (
    <AdminContext.Provider value={staff}>
      <div className="min-h-screen bg-slate-100 md:flex">
        <aside className="bg-navy-dark text-white md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col">
          <div className="flex items-center gap-3 p-4">
            <img src="/brand/logo-tk.png" alt="" className="h-10 w-10 rounded-full" />
            <div>
              <div className="font-extrabold leading-tight">TrendKhabar</div>
              <div className="text-xs text-white/60">Newsroom</div>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-1 md:flex-col md:pb-0">
            <SideLink to="/admin" exact>
              Dashboard
            </SideLink>
            <SideLink to="/admin/articles/new">+ New article</SideLink>
            <SideLink to="/admin/seo">SEO</SideLink>
            {isAdmin && <SideLink to="/admin/categories">Categories</SideLink>}
            {isAdmin && <SideLink to="/admin/users">Users</SideLink>}
            <a
              href="/hi"
              target="_blank"
              rel="noreferrer"
              className="whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold text-white/75 hover:bg-white/10"
            >
              View site ↗
            </a>
            <button
              type="button"
              className="whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold text-red-300 md:hidden"
              onClick={signOut}
            >
              Sign out
            </button>
          </nav>
          <div className="hidden border-t border-white/10 p-4 text-sm md:block">
            <div className="truncate font-semibold">{staff.name}</div>
            <div className="truncate text-white/60">
              {staff.email} · <span className="capitalize">{staff.role}</span>
            </div>
            <button type="button" className="mt-2 font-semibold text-red-300 hover:text-red-200" onClick={signOut}>
              Sign out
            </button>
          </div>
        </aside>
        <main className="min-w-0 flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </AdminContext.Provider>
  )
}

function SideLink({
  to,
  exact,
  children,
}: {
  to: '/admin' | '/admin/articles/new' | '/admin/categories' | '/admin/users' | '/admin/seo'
  exact?: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      to={to}
      activeOptions={{ exact }}
      className="whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold text-white/75 hover:bg-white/10"
      activeProps={{ className: 'bg-brand text-white hover:bg-brand' }}
    >
      {children}
    </Link>
  )
}
