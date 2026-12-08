import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function BookParcelPage() {
  const { token, logout } = useAuth()
  const [hubs, setHubs] = useState([])
  const [loading, setLoading] = useState(true)
  const [originHubId, setHub] = useState('')
  const [destinationCity, setCity] = useState('')
  const [weight, setWeight] = useState('')
  const [serviceType, setService] = useState('standard')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [tracking, setTracking] = useState('')
  const kg = Number(weight)
  const estimate = kg >= 0.1 && kg <= 30 ? '₹' + Math.round((50 + 20 * kg) * (serviceType === 'express' ? 1.5 : 1)) : '—'
  useEffect(() => {
    api('/hubs').then(data => setHubs(data.filter(h => h.isOperational))).catch(() => setError('Unable to load origin hubs.')).finally(() => setLoading(false))
  }, [])
  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setTracking('')
    try {
      const parcel = await api('/parcels', { method: 'POST', token, body: { originHubId, destinationCity, weightKg: kg, serviceType } })
      setTracking(parcel.trackingId)
      setWeight('')
      setCity('')
    } catch (err) { if (err.status === 401) logout(); else setError(err.message) }
    finally { setBusy(false) }
  }
  return <section><h1>Book a parcel</h1><form className="panel booking" onSubmit={submit}>
    <label>Origin hub<select required value={originHubId} onChange={e => setHub(e.target.value)}><option value="">{loading ? 'Loading hubs…' : hubs.length ? 'Select a hub' : 'No operational hubs available'}</option>{hubs.map(h => <option key={h._id} value={h._id}>{h.name} · {h.city}</option>)}</select></label>
    <label>Destination city<input required value={destinationCity} onChange={e => setCity(e.target.value)} /></label>
    <label>Weight (kg)<input type="number" min="0.1" max="30" step="any" required value={weight} onChange={e => setWeight(e.target.value)} /></label>
    <label>Service<select value={serviceType} onChange={e => setService(e.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></label>
    <p>Estimated charge: <strong>{estimate}</strong></p><button disabled={busy || !hubs.length}>{busy ? 'Booking…' : 'Book parcel'}</button>
    {error && <p role="alert">{error}</p>}{tracking && <p role="status">Booked · {tracking}<br /><Link to="/my-parcels">View my parcels</Link></p>}
  </form></section>
}
