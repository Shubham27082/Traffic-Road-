'use strict'
const mongoose = require('mongoose')
const { MONGO_URI, NODE_ENV } = require('./env')
const logger = require('../utils/logger')

let isConnected = false

async function connectDB() {
  if (isConnected) return

  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 3000,
    })
    isConnected = true
    logger.info(`MongoDB connected: ${MONGO_URI}`)
  } catch (err) {
    // MongoDB is optional — app works without it
    logger.warn(`MongoDB unavailable (running without DB): ${err.message}`)
  }
}

module.exports = { connectDB }
