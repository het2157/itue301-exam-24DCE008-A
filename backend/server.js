import express from 'express'
import cors from 'cors'
import { connectDB } from './config/db.js'
import './listeners/notificationListener.js'
import requestLogger from './middleware/requestLogger.js'
import notFound from './middleware/notFound.js'
import errorHandler from './middleware/errorHandler.js'
import authRoutes from './routes/authRoutes.js'
import hubRoutes from './routes/hubRoutes.js'
import parcelRoutes from './routes/parcelRoutes.js'

const app = express()
app.use(requestLogger)
app.use(cors({ exposedHeaders: ['X-Cache'] }))
app.use(express.json())
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/hubs', hubRoutes)
app.use('/api/v1/parcels', parcelRoutes)
app.use(notFound)
app.use(errorHandler)

if (!process.env.JWT_SECRET) throw new Error('Set JWT_SECRET in backend/.env')
await connectDB()
const port = process.env.PORT || 5000
app.listen(port, () => console.log('SwiftParcel API listening on port', port))
