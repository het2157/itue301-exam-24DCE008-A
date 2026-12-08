import { randomUUID } from 'node:crypto'
import Customer from '../models/Customer.js'
import Hub from '../models/Hub.js'
import Parcel, { flow } from '../models/Parcel.js'
import parcelEvents from '../events/parcelEvents.js'

export async function book(req, res) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body
  if (typeof originHubId !== 'string' || !await Hub.exists({ _id: originHubId, isOperational: true })) {
    return res.status(400).json({ success: false, message: 'Choose an operational origin hub.' })
  }
  const customer = await Customer.findById(req.user.id).select('email')
  if (!customer) return res.status(401).json({ success: false, message: 'Customer account unavailable.' })
  const charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1))
  const parcel = await Parcel.create({ trackingId: 'SP-' + randomUUID(), customerId: customer.id, originHubId, destinationCity, weightKg, serviceType, charge })
  parcelEvents.emit('parcel-booked', { trackingId: parcel.trackingId, destinationCity, email: customer.email })
  res.status(201).json(parcel)
}

export async function myParcels(req, res) {
  res.json(await Parcel.find({ customerId: req.user.id }).sort({ createdAt: -1 }).populate('originHubId', 'name city'))
}

export async function agentParcels(req, res) {
  res.json(await Parcel.find().select('trackingId destinationCity status serviceType').sort({ createdAt: -1 }).lean())
}

export async function cancel(req, res) {
  const existing = await Parcel.findById(req.params.id).select('customerId')
  if (!existing) return res.status(404).json({ success: false, message: 'Parcel not found.' })
  if (!existing.customerId.equals(req.user.id)) return res.status(403).json({ success: false, message: 'Only the owner can cancel.' })
  const parcel = await Parcel.findOneAndUpdate({ _id: existing.id, customerId: req.user.id, status: 'booked' }, { status: 'cancelled' }, { new: true })
  if (!parcel) return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled.' })
  res.json(parcel)
}

export async function advance(req, res) {
  const status = req.body?.status
  const index = flow.indexOf(status)
  if (index < 1) return res.status(400).json({ success: false, message: 'Choose a valid next status.' })
  const parcel = await Parcel.findOneAndUpdate({ _id: req.params.id, status: flow[index - 1] }, { status }, { new: true })
  if (parcel) return res.json(parcel)
  if (!await Parcel.exists({ _id: req.params.id })) return res.status(404).json({ success: false, message: 'Parcel not found.' })
  res.status(400).json({ success: false, message: 'Move forward one status at a time.' })
}
