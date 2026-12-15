import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api/client'
import AuthCard from '../components/AuthCard'
import { Field, Notice, primaryButton } from '../components/ui'
import { useAuth } from '../contexts/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const user = await login(identifier.trim(), password)
      navigate(from ?? (user.role === 'ADMIN' ? '/admin' : '/'), { replace: true })
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <AuthCard title="Đăng nhập">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email hoặc số điện thoại" required autoComplete="username" value={identifier} onChange={setIdentifier} />
        <Field label="Mật khẩu" required type="password" autoComplete="current-password" value={password} onChange={setPassword} />
        <Notice kind="error">{error}</Notice>
        <button className={`${primaryButton} w-full`} disabled={busy}>Đăng nhập</button>
        <div className="flex justify-between text-sm text-brand-light">
          <Link to="/forgot-password" className="hover:underline">Quên mật khẩu?</Link>
          <Link to="/register" className="hover:underline">Tạo tài khoản</Link>
        </div>
      </form>
    </AuthCard>
  )
}
