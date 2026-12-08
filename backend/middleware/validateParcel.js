export default function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType = 'standard' } = req.body || {}
  if (typeof destinationCity !== 'string' || !destinationCity.trim() ||
      !Number.isFinite(weightKg) || weightKg < 0.1 || weightKg > 30 ||
      !['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'Enter a destination, a weight from 0.1 to 30 kg and a valid service.' })
  }
  next()
}
