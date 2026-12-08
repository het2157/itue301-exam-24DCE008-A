import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'

export default function AgentPanel() {
  const { token, logout } = useAuth()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function update(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setMessage('')
    setBusy(true)
    try {
      const parcel = await api('/parcels/' + encodeURIComponent(data.get('id').trim()) + '/status', { method: 'PATCH', token, body: { status: data.get('status') } })
      setMessage(parcel.trackingId + ' · ' + parcel.status)
    } catch (error) { if (error.status === 401) logout(); else setMessage(error.message) }
    finally { setBusy(false) }
  }
  return <section><h1>Agent panel</h1><form className="panel booking" onSubmit={update}><h2>Update parcel status</h2>
    <label>Parcel database ID<input name="id" required pattern="[a-fA-F0-9]{24}" title="24-character parcel ID from the booking record" /></label>
    <label>Next status<select name="status"><option>in-transit</option><option>out-for-delivery</option><option>delivered</option></select></label>
    <button disabled={busy}>{busy ? 'Updating…' : 'Update status'}</button><output>{message}</output></form></section>
}
