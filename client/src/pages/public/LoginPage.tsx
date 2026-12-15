import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button, FormField, Input } from '@/components/shared'
import { AuthShell } from '@/components/customer/AuthShell'
import { homeFor, useAuth } from '@/auth'
import { getErrorMessage } from '@/lib/api'

const schema = z.object({ email: z.string().email('Email tidak valid'), password: z.string().min(1, 'Password wajib diisi') })
type Values = z.infer<typeof schema>

export function LoginPage() {
  const { user, login } = useAuth()
  const nav = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from
  const [serverError, setServerError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) })

  if (user) return <Navigate to={homeFor(user)} replace />

  const onSubmit = handleSubmit(async (v) => {
    setServerError(null)
    try {
      const u = await login(v.email, v.password)
      const dest = homeFor(u)
      nav(from && from.startsWith(dest) ? from : dest, { replace: true })
    } catch (e) { setServerError(getErrorMessage(e, 'Email atau password salah.')) }
  })

  return (
    <AuthShell title="Masuk ke AutoCare" subtitle="Kelola reservasi dan riwayat servis kendaraanmu."
      footer={<>Belum punya akun? <Link to="/register" className="font-semibold text-brand hover:underline">Daftar</Link></>}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {serverError && <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-red-700">{serverError}</p>}
        <FormField label="Email" required error={errors.email?.message}><Input type="email" autoComplete="email" {...register('email')} /></FormField>
        <FormField label="Password" required error={errors.password?.message}><Input type="password" autoComplete="current-password" {...register('password')} /></FormField>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Masuk</Button>
      </form>
    </AuthShell>
  )
}
