export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)
  if (err.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: 'Validation failed.', errors: Object.values(err.errors).map(e => e.message) })
  }
  if (err.code === 11000) {
    const message = err.keyPattern?.email ? 'Email already registered.' : 'A record with this unique value already exists.'
    return res.status(409).json({ success: false, message })
  }
  if (err.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid field value or ID.' })
  const status = err.status || 500
  if (status >= 500) console.error(err.name)
  res.status(status).json({ success: false, message: status >= 500 ? 'Server error.' : err.message })
}
