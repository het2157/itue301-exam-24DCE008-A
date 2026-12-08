import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import ParcelCard from '../components/ParcelCard'

export default function MyParcelsPage() {
  const { token, logout } = useAuth()
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [filter, setFilter] = useState('All')
  const [busy, setBusy] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    api('/parcels/my', { token, signal: controller.signal }).then(setParcels).catch(err => {
      if (err.status === 401) logout()
      else if (!controller.signal.aborted) setError('Unable to load your parcels. Please try again.')
    }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [token, logout, attempt])
  async function cancel(trackingId) {
    setBusy(trackingId)
    setActionError('')
    try {
      const parcel = parcels.find(p => p.trackingId === trackingId)
      const updated = await api('/parcels/' + parcel._id + '/cancel', { method: 'PATCH', token })
      setParcels(previous => previous.map(p => p._id === updated._id ? updated : p))
    } catch (err) { if (err.status === 401) logout(); else setActionError(err.message) }
    finally { setBusy('') }
  }
  const visible = filter === 'All' ? parcels : parcels.filter(p => p.status === filter)
  const counts = { All: parcels.length }
  for (const parcel of parcels) counts[parcel.status] = (counts[parcel.status] || 0) + 1
  return <section><div className="row"><h1>My parcels</h1><Link className="book-link" to="/book">Book a parcel ↗</Link></div>
    <div className="filter-tools"><label className="filter">Status<select value={filter} onChange={e => setFilter(e.target.value)}>{['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'].map(s => <option value={s} key={s}>{s} ({counts[s] || 0})</option>)}</select></label>
    <button className="secondary" disabled={loading || Boolean(busy)} onClick={() => setAttempt(n => n + 1)}>Refresh status</button></div>
    {loading && <p role="status">Loading your parcels…</p>}{error && <p role="alert">{error} <button onClick={() => setAttempt(n => n + 1)}>Retry</button></p>}
    {actionError && <p role="alert">{actionError}</p>}{!loading && !error && (visible.length ? <div className="cards">{visible.map(p => <ParcelCard key={p._id} {...p} onCancel={cancel} busy={Boolean(busy)} />)}</div> : <p>{parcels.length ? 'No parcels with this status.' : 'Your bookings will appear here.'}</p>)}
  </section>
}
