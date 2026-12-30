import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button, FormField, Input } from '@/components/shared'
import { AuthShell } from '@/components/customer/AuthShell'
import { homeFor, useAuth } from '@/auth'
import { getErrorMessage } from '@/lib/api'

const schema = z.object({
  name: z.string().min(3, 'Nama minimal 3 karakter'),
  email: z.string().email('Email tidak valid'),
  phone: z.string().regex(/^[0-9+\-\s]{8,16}$/, 'Nomor telepon tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  confirm: z.string(),
}).refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'Konfirmasi password tidak sama' })
type Values = z.infer<typeof schema>

export function RegisterPage() {
  const { user, register: signUp } = useAuth()
  const nav = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) })

  if (user) return <Navigate to={homeFor(user)} replace />

  const onSubmit = handleSubmit(async (v) => {
    setServerError(null)
    try { const u = await signUp({ name: v.name, email: v.email, phone: v.phone, password: v.password }); nav(homeFor(u), { replace: true }) }
    catch (e) { setServerError(getErrorMessage(e, 'Pendaftaran gagal. Coba lagi.')) }
  })

  return (
    <AuthShell title="Buat akun baru" subtitle="Daftar gratis dan mulai booking servis."
      footer={<>Sudah punya akun? <Link to="/login" className="font-semibold text-brand hover:underline">Masuk</Link></>}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {serverError && <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-red-700">{serverError}</p>}
        <FormField label="Nama lengkap" required error={errors.name?.message}><Input autoComplete="name" {...register('name')} /></FormField>
        <FormField label="Email" required error={errors.email?.message}><Input type="email" autoComplete="email" {...register('email')} /></FormField>
        <FormField label="No. telepon" required error={errors.phone?.message}><Input type="tel" autoComplete="tel" {...register('phone')} /></FormField>
        <FormField label="Password" required error={errors.password?.message}><Input type="password" autoComplete="new-password" {...register('password')} /></FormField>
        <FormField label="Konfirmasi password" required error={errors.confirm?.message}><Input type="password" autoComplete="new-password" {...register('confirm')} /></FormField>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Daftar</Button>
      </form>
    </AuthShell>
  )
}
