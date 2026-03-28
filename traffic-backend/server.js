'use strict'
require('dotenv').config()
const app    = require('./src/app')
const { connectDB } = require('./src/config/db')
const { PORT }      = require('./src/config/env')
const logger        = require('./src/utils/logger')

async function start() {
  // Connect DB (optional — app works without it)
  await connectDB()

  const server = app.listen(PORT, () => {
    logger.info(`🚦 Smart Traffic Routing API running on http://localhost:${PORT}`)
    logger.info(`📍 Endpoints:`)
    logger.info(`   GET  /health`)
    logger.info(`   GET  /api/locations`)
    logger.info(`   GET  /api/route?source=BTM&destination=Whitefield`)
    logger.info(`   GET  /api/routes/alternatives?source=BTM&destination=Whitefield&k=3`)
    logger.info(`   GET  /api/graph`)
    logger.info(`   GET  /api/traffic/current`)
    logger.info(`   POST /api/cache/clear`)
  })

  // Graceful shutdown
  const shutdown = (signal) => {
    logger.info(`${signal} received — shutting down gracefully`)
    server.close(() => {
      logger.info('Server closed')
      process.exit(0)
    })
    setTimeout(() => process.exit(1), 10000)
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT',  () => shutdown('SIGINT'))
  process.on('uncaughtException',  err => { logger.error('Uncaught Exception:', err);  process.exit(1) })
  process.on('unhandledRejection', err => { logger.error('Unhandled Rejection:', err); process.exit(1) })
}

start()
