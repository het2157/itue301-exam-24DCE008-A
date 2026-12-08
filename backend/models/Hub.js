import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  name: { type: String, required: true },
  city: { type: String, required: true },
  pincode: { type: String, required: true, match: /^\d{6}$/ },
  isOperational: { type: Boolean, default: true }
}, { timestamps: true })

export default mongoose.model('Hub', schema, 'Hub')
