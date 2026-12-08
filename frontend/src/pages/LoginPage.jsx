import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'

export default function LoginPage({ agent = false }) {
  const { token, role, login } = useAuth()
  const [register, setRegister] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (token && (!agent || role === 'agent')) return <Navigate replace to={role === 'agent' ? '/agent' : '/my-parcels'} />
  async function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      if (register) await api('/auth/register', { method: 'POST', body: fields })
      await login(fields.email, fields.password, agent ? 'agent' : undefined)
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }
  return <section className="login"><div><h1>Parcel booking<br />&amp; tracking.</h1><p>Book a delivery and follow your parcel from the origin hub to its destination.</p></div>
    <form className="panel" onSubmit={submit}><h2>{agent ? 'Delivery agent sign in' : register ? 'Create an account' : 'Sign in'}</h2>
      {register && <label>Name<input name="name" autoComplete="name" required /></label>}
      <label>Email<input type="email" name="email" autoComplete="email" required /></label>
      <label>Password<input type="password" name="password" autoComplete={register ? 'new-password' : 'current-password'} required /></label>
      {error && <p role="alert">{error}</p>}<button disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
      {agent ? <Link to="/">Back to customer area</Link> : <button type="button" className="secondary" disabled={busy} onClick={() => { setRegister(!register); setError('') }}>{register ? 'Back to sign in' : 'Create customer account'}</button>}
    </form></section>
}
