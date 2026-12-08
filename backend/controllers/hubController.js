import Hub from '../models/Hub.js'
import { hubCache, hubKey } from '../cache/hubCache.js'

let version = 0
export async function listHubs(req, res) {
  const cached = hubCache.get(hubKey)
  if (cached) return res.set('X-Cache', 'HIT').json(cached)
  const readVersion = version
  const hubs = await Hub.find().sort({ city: 1 }).lean()
  if (readVersion === version) hubCache.set(hubKey, hubs)
  res.set('X-Cache', 'MISS').json(hubs)
}

export async function toggleHub(req, res) {
  const hub = await Hub.findByIdAndUpdate(req.params.id, [{ $set: { isOperational: { $not: ['$isOperational'] } } }], { new: true })
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found.' })
  version++
  hubCache.del(hubKey)
  res.json(hub)
}
