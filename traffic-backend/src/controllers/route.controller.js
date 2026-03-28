'use strict'
const { calculateRoute, calculateAlternativeRoutes, clearCache } = require('../services/traffic.service')
const { getLocations, BANGALORE_EDGES } = require('../services/graph.service')
const { getTimeBasedTraffic } = require('../utils/traffic.util')
const logger = require('../utils/logger')

// Optional DB logging — gracefully skipped if Mongoose not connected
let RouteLog
try { RouteLog = require('../models/RouteLog.model') } catch (_) {}

/**
 * GET /api/route?source=BTM&destination=Whitefield
 */
async function getRoute(req, res, next) {
  try {
    const { source, destination } = req.query
    logger.info(`Route request: ${source} → ${destination}`)

    const result = calculateRoute(source, destination)

    // Log to DB (non-blocking)
    if (RouteLog) {
      RouteLog.create({
        source, destination,
        path:     result.path,
        distance: result.distance,
        time:     result.time,
        traffic:  result.traffic,
        ip:       req.ip,
        userAgent: req.get('user-agent'),
      }).catch(e => logger.debug(`DB log skipped: ${e.message}`))
    }

    res.json({
      success: true,
      data: {
        source,
        destination,
        path:        result.path,
        distance:    result.distance,
        time:        result.time,
        traffic:     result.traffic,
        trafficColor: result.trafficColor,
        hops:        result.hops,
        cached:      result.cached,
        timestamp:   result.timestamp,
      },
    })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/routes/alternatives?source=BTM&destination=Whitefield&k=3
 */
async function getAlternativeRoutes(req, res, next) {
  try {
    const { source, destination } = req.query
    const k = Math.min(parseInt(req.query.k || '3', 10), 5)

    logger.info(`Alternative routes request: ${source} → ${destination} (k=${k})`)
    const result = calculateAlternativeRoutes(source, destination, k)

    res.json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/locations
 */
function getLocationsHandler(req, res) {
  const locations = getLocations()
  res.json({
    success: true,
    data: {
      locations,
      count: locations.length,
    },
  })
}

/**
 * GET /api/graph
 * Returns full graph structure (for frontend visualization)
 */
function getGraph(req, res) {
  const edges = BANGALORE_EDGES.map(e => ({
    from:         e.from,
    to:           e.to,
    baseDistance: e.baseDistance,
    trafficFactor: e.trafficFactor,
  }))
  res.json({ success: true, data: { nodes: getLocations(), edges } })
}

/**
 * GET /api/traffic/current
 */
function getCurrentTraffic(req, res) {
  const traffic = getTimeBasedTraffic()
  res.json({
    success: true,
    data: {
      level:   traffic.label,
      factor:  traffic.factor,
      speedKmh: traffic.speedKmh,
      color:   traffic.color,
      hour:    new Date().getHours(),
      timestamp: new Date().toISOString(),
    },
  })
}

/**
 * POST /api/cache/clear  (admin)
 */
function clearCacheHandler(req, res) {
  clearCache()
  logger.info('Cache cleared')
  res.json({ success: true, message: 'Cache cleared' })
}

module.exports = {
  getRoute,
  getAlternativeRoutes,
  getLocationsHandler,
  getGraph,
  getCurrentTraffic,
  clearCacheHandler,
}
