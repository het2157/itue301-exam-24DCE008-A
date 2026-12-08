import { Router } from 'express'
import { book, myParcels, cancel, advance } from '../controllers/parcelController.js'
import authGuard from '../middleware/authGuard.js'
import authorize from '../middleware/authorize.js'
import validateParcel from '../middleware/validateParcel.js'

const router = Router()
router.use(authGuard)
router.post('/', authorize('customer'), validateParcel, book)
router.get('/my', authorize('customer'), myParcels)
router.patch('/:id/cancel', cancel)
router.patch('/:id/status', authorize('agent'), advance)
export default router
