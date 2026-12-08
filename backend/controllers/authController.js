import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Customer from '../models/Customer.js'

export async function register(req, res) {
  const { name, email, password, phone } = req.body || {}
  if (typeof email !== 'string' || typeof name !== 'string' || typeof password !== 'string' || !password.trim() || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ success: false, message: 'Enter your name, email and a password of up to 72 bytes.' })
  }
  const customer = await Customer.create({ name, email, phone, password: await bcrypt.hash(password, 10) })
  res.status(201).json({ id: customer.id, name: customer.name, role: customer.role })
}

export async function login(req, res) {
  const { email, password } = req.body || {}
  const customer = typeof email === 'string' && await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password')
  if (!customer || typeof password !== 'string' || !await bcrypt.compare(password, customer.password)) {
    return res.status(401).json({ success: false, message: 'Incorrect email or password.' })
  }
  const { id, role, name } = customer
  const token = jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '1h' })
  res.json({ customer: { id, name }, role, token })
}
