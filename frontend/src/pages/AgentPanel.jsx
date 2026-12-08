import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'

const nextStep = {
  booked: ['in-transit', 'Dispatch parcel'],
  'in-transit': ['out-for-delivery', 'Send out for delivery'],
  'out-for-delivery': ['delivered', 'Mark delivered']
}

export default function AgentPanel() {
  const { token, logout } = useAuth()
  const [parcels, setParcels] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [revision, setRevision] = useState(0)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    api('/parcels', { token, signal: controller.signal }).then(setParcels).catch(err => {
      if (err.status === 401) logout()
      else if (!controller.signal.aborted) setError(err.message)
    }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [token, logout, revision])

  async function advance(parcel) {
    setBusy(parcel._id)
    setError('')
    try {
      const updated = await api('/parcels/' + parcel._id + '/status', {
        method: 'PATCH', token, body: { status: nextStep[parcel.status][0] }
      })
      setParcels(previous => previous.map(p => p._id === updated._id ? updated : p))
    } catch (err) {
      if (err.status === 401) logout()
      else setError(err.message + ' Refresh the list to see the latest status.')
    } finally { setBusy('') }
  }

  const search = query.trim().toLowerCase()
  const visible = parcels.filter(p => [p.trackingId, p.destinationCity].some(value => value.toLowerCase().includes(search)))
  return <section><h1>Agent panel</h1>
    <div className="filter-tools">
      <label>Find a parcel<input type="search" placeholder="Tracking ID or city" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <button className="secondary" disabled={loading || Boolean(busy)} onClick={() => setRevision(n => n + 1)}>Refresh list</button>
    </div>
    {error && <p role="alert">{error}</p>}
    {loading ? <p role="status">Loading parcels…</p> : <div className="cards">
      {visible.map(parcel => <article className="panel" key={parcel._id}>
        <div className="row"><h2>{parcel.destinationCity}</h2><span className="pill" style={{ background: '#e1eadf' }}>{parcel.status}</span></div>
        <code>{parcel.trackingId}</code><p>{parcel.serviceType === 'express' ? 'Express' : 'Standard'} delivery</p>
        {nextStep[parcel.status] && <button disabled={Boolean(busy)} onClick={() => advance(parcel)}>
          {busy === parcel._id ? 'Updating…' : nextStep[parcel.status][1]}
        </button>}
      </article>)}
      {!visible.length && !error && <p>{query ? 'No matching parcels.' : 'No parcels have been booked yet.'}</p>}
    </div>}
  </section>
}
