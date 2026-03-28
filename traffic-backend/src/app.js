'use strict'
const express     = require('express')
const helmet      = require('helmet')
const cors        = require('cors')
const morgan      = require('morgan')
const compression = require('compression')
const rateLimit   = require('express-rate-limit')

const { NODE_ENV, RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX } = require('./config/env')
const routeRoutes = require('./routes/route.routes')
const { errorMiddleware, notFoundMiddleware } = require('./middleware/error.middleware')
const logger = require('./utils/logger')

const app = express()

// ─── Security ─────────────────────────────────────────────────────────────────
app.use(helmet())
app.use(cors({
  origin:  '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

// ─── Rate limiting ────────────────────────────────────────────────────────────
app.use('/api', rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max:      RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { success: false, error: { message: 'Too many requests, please try again later.' } },
}))

// ─── Body / compression ───────────────────────────────────────────────────────
app.use(compression())
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: false }))

// ─── Logging ──────────────────────────────────────────────────────────────────
if (NODE_ENV !== 'test') {
  app.use(morgan('[:date[iso]] :method :url :status :response-time ms', {
    stream: { write: msg => logger.info(msg.trim()) },
  }))
}

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status:    'ok',
    env:       NODE_ENV,
    uptime:    process.uptime().toFixed(1) + 's',
    timestamp: new Date().toISOString(),
  })
})

// ─── API routes ───────────────────────────────────────────────────────────────
app.use('/api', routeRoutes)

// ─── 404 + Error handlers ─────────────────────────────────────────────────────
app.use(notFoundMiddleware)
app.use(errorMiddleware)

module.exports = app
