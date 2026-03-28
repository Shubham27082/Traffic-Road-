'use strict'
const { NODE_ENV } = require('../config/env')

const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 }
const COLORS = { error: '\x1b[31m', warn: '\x1b[33m', info: '\x1b[36m', debug: '\x1b[90m', reset: '\x1b[0m' }

function log(level, ...args) {
  if (NODE_ENV === 'test') return
  const ts    = new Date().toISOString()
  const color = COLORS[level] || ''
  console[level === 'error' ? 'error' : 'log'](
    `${color}[${ts}] [${level.toUpperCase()}]${COLORS.reset}`, ...args
  )
}

module.exports = {
  error: (...a) => log('error', ...a),
  warn:  (...a) => log('warn',  ...a),
  info:  (...a) => log('info',  ...a),
  debug: (...a) => log('debug', ...a),
}
