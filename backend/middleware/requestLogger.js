export default function requestLogger(req, res, next) {
  const start = performance.now()
  const path = req.path
  res.on('finish', () => {
    const elapsed = (performance.now() - start).toFixed(1)
    console.log(`[${req.method}] [${path}] [${res.statusCode}] [${elapsed} ms]`)
  })
  next()
}
