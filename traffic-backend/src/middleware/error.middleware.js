'use strict'
const logger = require('../utils/logger')

function errorMiddleware(err, req, res, next) {
  const status  = err.status || 500
  const message = err.message || 'Internal Server Error'

  if (status >= 500) logger.error(`[${req.method}] ${req.path} → ${status}: ${message}`)
  else               logger.warn (`[${req.method}] ${req.path} → ${status}: ${message}`)

  res.status(status).json({
    success: false,
    error: {
      type:    err.name    || 'Error',
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  })
}

function notFoundMiddleware(req, res) {
  res.status(404).json({
    success: false,
    error: { type: 'NotFound', message: `Route ${req.method} ${req.path} not found` },
  })
}

module.exports = { errorMiddleware, notFoundMiddleware }
