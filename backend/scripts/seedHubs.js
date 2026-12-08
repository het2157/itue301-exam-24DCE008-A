import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import Hub from '../models/Hub.js'

try {
  await connectDB()
  for (const [city, pincode, isOperational] of [
    ['Anand', '388001', true], ['Surat', '395001', true], ['Vadodara', '390001', false]
  ]) {
    const name = city + ' Central'
    await Hub.updateOne({ name }, { $setOnInsert: { name, city, pincode, isOperational } }, { upsert: true })
  }
  console.log('Hub seed complete.')
} finally {
  await mongoose.disconnect()
}
