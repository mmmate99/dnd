import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { authService } from '../api/client'

export default function AuthModal({ initialMode = 'login', onClose }) {
  const [mode, setMode] = useState(initialMode)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const { login, register } = useAuth()
  const toast = useToast()

  function set(field) { return e => setForm(f => ({ ...f, [field]: e.target.value })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(form.username, form.password)
        toast.success(`Üdv, ${form.username}! A kaland vár.`)
      } else {
        await register(form.username, form.email, form.password)
        toast.success('Neved bekerült a krónikába!')
      }
      onClose()
    } catch (err) {
      setError(err?.message || 'Ismeretlen hiba.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <button className="modal-close" onClick={onClose}>✕</button>

        {mode === 'login' ? (
          <>
            <div className="modal-title">Belépés</div>
            <div className="modal-sub">Azonosítsd magad, kalandor</div>
          </>
        ) : (
          <>
            <div className="modal-title">Regisztráció</div>
            <div className="modal-sub">Írd be neved a krónikába</div>
          </>
        )}

        {error && (
          <div style={{ background: 'rgba(139,26,26,0.2)', border: '1px solid var(--blood)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', marginBottom: '20px', fontFamily: 'var(--font-ui)', fontSize: '11px', letterSpacing: '1px', color: '#e05050' }}>
            ✕ &nbsp; {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Felhasználónév</label>
            <input className="form-input" type="text" placeholder="pl. ThornBlade" value={form.username} onChange={set('username')} required autoFocus />
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">E-mail</label>
              <input className="form-input" type="email" placeholder="hős@birodalom.hu" value={form.email} onChange={set('email')} required />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Jelszó</label>
            <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={set('password')} required />
          </div>

          {mode === 'login' && (
            <div style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: '12px', color: 'var(--text-dim)', marginBottom: '16px' }}>
              Demo: admin / admin123 &nbsp;|&nbsp; kalandor / hero123
            </div>
          )}

          <button className="btn btn-gold" style={{ width: '100%', justifyContent: 'center' }} type="submit" disabled={loading}>
            {loading ? '⌛ Várj...' : mode === 'login' ? '⚔ Belépés' : '📜 Regisztráció'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: '13px', color: 'var(--text-dim)' }}>
          {mode === 'login'
            ? <>Még nincs karakterlapod? <span style={{ color: 'var(--gold-dark)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => { setMode('register'); setError('') }}>Regisztrálj</span></>
            : <>Már ismert kalandor vagy? <span style={{ color: 'var(--gold-dark)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => { setMode('login'); setError('') }}>Lépj be</span></>
          }
        </div>
      </div>
    </div>
  )
}