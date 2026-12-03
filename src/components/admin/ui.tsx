import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

export interface Staff {
  id: string
  email: string
  name: string
  role: 'admin' | 'editor'
}

export const AdminContext = createContext<Staff | null>(null)
export const useAdmin = () => useContext(AdminContext) as Staff

export function useLoad<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState<string>()
  const [loading, setLoading] = useState(true)
  const run = useCallback(() => {
    setLoading(true)
    setError(undefined)
    load()
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
    // biome-ignore lint/correctness/useExhaustiveDependencies: deps are passed by the caller
  }, deps)
  useEffect(run, [run])
  return { data, error, loading, reload: run }
}

export const inputCls =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-[0.95rem] outline-none focus:border-brand focus:ring-2 focus:ring-brand/15'

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: ReactNode
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  )
}

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
}) {
  const styles = {
    primary: 'bg-brand text-white hover:bg-brand-dark',
    secondary: 'bg-navy text-white hover:bg-navy-dark',
    danger: 'bg-white text-red-700 border border-red-200 hover:bg-red-50',
    ghost: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50',
  }[variant]
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${styles} ${className}`}
    />
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      {children}
    </div>
  )
}

export function Notice({ kind, children }: { kind: 'error' | 'success'; children: ReactNode }) {
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={`rounded-md px-4 py-3 text-sm font-medium ${
        kind === 'error' ? 'bg-red-50 text-red-800' : 'bg-emerald-50 text-emerald-800'
      }`}
    >
      {children}
    </div>
  )
}

export function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <span className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-brand" />
    </div>
  )
}
