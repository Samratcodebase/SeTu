import { useState } from 'react'
import { ShieldCheck, X } from 'lucide-react'
import { login, register, storeAuth } from '../../api'

export default function AuthModal({ close, onAuth }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const body = mode === 'login'
        ? { phone: form.phone, password: form.password }
        : {
            name: form.name,
            phone: form.phone,
            password: form.password,
            ...(form.email.trim() ? { email: form.email.trim() } : {}),
          }
      const data = mode === 'login' ? await login(body) : await register(body)
      onAuth(storeAuth(data))
    } catch (requestError) {
      setError(mode === 'login' && requestError.code === 'INVALID_CREDENTIALS'
        ? 'The phone number or password is incorrect.'
        : requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={close}>
      <div className="auth-modal" onMouseDown={event => event.stopPropagation()}>
        <button className="modal-close" onClick={close} aria-label="Close"><X /></button>
        <div className="auth-brand">
          <div className="brand-mark"><ShieldCheck /></div>
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p>{mode === 'login' ? 'Sign in to continue with CyberSetu' : 'Join to save and track help requests'}</p>
        </div>
        <form onSubmit={submit}>
          {mode === 'register' && (
            <label>Full name<input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} required minLength={2} maxLength={100} /></label>
          )}
          <label>Mobile number<input value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} required pattern="[6-9][0-9]{9}" placeholder="9876543210" /></label>
          {mode === 'register' && (
            <label>Email <small>(optional)</small><input type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /></label>
          )}
          <label>Password<input type="password" value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} required minLength={8} maxLength={72} /></label>
          {error && <div className="error-box">{error}</div>}
          <button className="primary full" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <button
          className="auth-switch"
          onClick={() => {
            setMode(current => current === 'login' ? 'register' : 'login')
            setError('')
          }}
        >
          {mode === 'login' ? 'New here? Create an account' : 'Already registered? Sign in'}
        </button>
      </div>
    </div>
  )
}
