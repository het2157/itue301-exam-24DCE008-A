const colours = { booked: '#dcecff', 'in-transit': '#ffe2bc', 'out-for-delivery': '#e7dcff', delivered: '#cbefdc', cancelled: '#e5e5e5' }

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel, busy }) {
  return <article className="panel"><div className="row"><h2>{destinationCity}</h2><span className="pill" style={{ background: colours[status] }}>{status}</span></div>
    <code>{trackingId}</code><dl><dt>Weight</dt><dd>{weightKg} kg</dd><dt>Service</dt><dd>{serviceType === 'express' ? <strong>EXPRESS</strong> : 'Standard'}</dd><dt>Charge</dt><dd>₹{charge}</dd></dl>
    {status === 'booked' && <button className="secondary" disabled={busy} onClick={() => onCancel(trackingId)}>Cancel</button>}
  </article>
}
