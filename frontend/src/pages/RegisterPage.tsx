import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api/client'
import AuthCard from '../components/AuthCard'
import { Field, Notice, primaryButton } from '../components/ui'
import { useAuth } from '../contexts/AuthContext'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.email && !form.phone) return setError('Vui lòng nhập email hoặc số điện thoại')
    if (form.password !== form.confirm) return setError('Mật khẩu nhập lại không khớp')
    setBusy(true)
    setError('')
    try {
      await register({ fullName: form.fullName, email: form.email || undefined, phone: form.phone || undefined, password: form.password })
      navigate('/', { replace: true })
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <AuthCard title="Đăng ký tài khoản">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Họ và tên" required autoComplete="name" value={form.fullName} onChange={set('fullName')} />
        <p className="text-sm text-slate-500">Chỉ cần nhập email hoặc số điện thoại (hoặc cả hai).</p>
        <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} />
        <Field label="Số điện thoại" type="tel" autoComplete="tel" pattern="0[0-9]{9,10}" title="Bắt đầu bằng 0, gồm 10–11 số" value={form.phone} onChange={set('phone')} />
        <Field label="Mật khẩu (tối thiểu 6 ký tự)" required type="password" minLength={6} autoComplete="new-password" value={form.password} onChange={set('password')} />
        <Field label="Nhập lại mật khẩu" required type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />
        <Notice kind="error">{error}</Notice>
        <button className={`${primaryButton} w-full`} disabled={busy}>Đăng ký</button>
        <p className="text-center text-sm">Đã có tài khoản? <Link to="/login" className="text-brand-light hover:underline">Đăng nhập</Link></p>
      </form>
    </AuthCard>
  )
}
