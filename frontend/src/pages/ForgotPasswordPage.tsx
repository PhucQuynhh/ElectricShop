import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import AuthCard from '../components/AuthCard'
import { Field, Notice, primaryButton } from '../components/ui'

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request')
  const [identifier, setIdentifier] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (action: () => Promise<unknown>, next: typeof step) => {
    setBusy(true)
    setError('')
    try {
      await action()
      setStep(next)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }
  const requestOtp = () => run(() => api.post('/auth/forgot-password', { identifier }), 'reset')

  return (
    <AuthCard title="Quên mật khẩu">
      {step === 'request' && (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); requestOtp() }}>
          <Field label="Email hoặc số điện thoại đã đăng ký" required value={identifier} onChange={setIdentifier} />
          <Notice kind="error">{error}</Notice>
          <button className={`${primaryButton} w-full`} disabled={busy}>Gửi mã OTP</button>
        </form>
      )}
      {step === 'reset' && (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(() => api.post('/auth/reset-password', { identifier, otp, newPassword }), 'done') }}>
          <Notice kind="info">Mã OTP 6 số có hiệu lực 15 phút. Ở môi trường dev, mã được in ra console backend.</Notice>
          <Field label="Mã OTP" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" value={otp} onChange={setOtp} />
          <Field label="Mật khẩu mới" required type="password" minLength={6} autoComplete="new-password" value={newPassword} onChange={setNewPassword} />
          <Notice kind="error">{error}</Notice>
          <button className={`${primaryButton} w-full`} disabled={busy}>Đặt lại mật khẩu</button>
          <button type="button" className="w-full text-sm text-brand-light hover:underline" disabled={busy} onClick={requestOtp}>Gửi lại mã</button>
        </form>
      )}
      {step === 'done' && (
        <div className="space-y-4">
          <Notice kind="success">Đặt lại mật khẩu thành công.</Notice>
          <Link to="/login" className={`${primaryButton} w-full`}>Đăng nhập</Link>
        </div>
      )}
    </AuthCard>
  )
}
