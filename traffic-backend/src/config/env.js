'use strict'
require('dotenv').config()

module.exports = {
  PORT:      process.env.PORT      || 5000,
  NODE_ENV:  process.env.NODE_ENV  || 'development',
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/traffic_routing',
  CACHE_TTL: parseInt(process.env.CACHE_TTL || '30', 10),
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
  RATE_LIMIT_MAX:       parseInt(process.env.RATE_LIMIT_MAX       || '100',   10),
}
