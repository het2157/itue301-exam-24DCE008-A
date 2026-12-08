import 'dotenv/config'
import mongoose from 'mongoose'

export function connectDB() {
  if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI in backend/.env')
  return mongoose.connect(process.env.MONGO_URI)
}
