import jwt from 'jsonwebtoken'

export default function authGuard(req, res, next) {
  try {
    const token = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '')?.[1]
    const { id, role } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    req.user = { id, role }
    next()
  } catch {
    res.status(401).json({ success: false, message: 'Please sign in again.' })
  }
}
