import { Router } from 'express'
import { book, myParcels, agentParcels, cancel, advance } from '../controllers/parcelController.js'
import authGuard from '../middleware/authGuard.js'
import authorize from '../middleware/authorize.js'
import validateParcel from '../middleware/validateParcel.js'

const router = Router()
router.post('/', authGuard, authorize('customer'), validateParcel, book)
router.get('/my', authGuard, authorize('customer'), myParcels)
router.get('/', authGuard, authorize('agent'), agentParcels)
router.patch('/:id/cancel', authGuard, cancel)
router.patch('/:id/status', authGuard, authorize('agent'), advance)
export default router
