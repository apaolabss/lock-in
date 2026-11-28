import { useState, type FormEvent } from 'react'
import { api } from '../lib/data'
import { PixelIcon } from './PixelIcon'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!email.includes('@')) return setError('Escribe un correo válido.')
    if (password.length < 6) return setError('La contraseña tiene al menos 6 caracteres.')
    setBusy(true)
    try {
      await api!.signIn(email.trim(), password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión. Revisa tu conexión.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="login">
      <div className="login__brand">
        <PixelIcon name="flower" size={56} />
        <h1 className="brand">LOCK IN.</h1>
        <p className="tagline">Let's make things bloom.</p>
      </div>
      <form className="card login__form" onSubmit={submit} noValidate>
        <label>
          Correo
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Contraseña
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn--primary" disabled={busy}>
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  )
}

export function NotConfigured() {
  return (
    <main className="login">
      <div className="login__brand">
        <PixelIcon name="flower" size={56} />
        <h1 className="brand">LOCK IN.</h1>
      </div>
      <div className="card">
        <p>Falta conectar la base de datos. Agrega <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code> (revisa el README).</p>
      </div>
    </main>
  )
}
