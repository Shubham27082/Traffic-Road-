'use strict'
const NodeCache = require('node-cache')
const { dijkstra, kShortestPaths } = require('../utils/dijkstra')
const { buildGraph, buildBaseGraph, isValidLocation } = require('./graph.service')
const { estimateTime, routeTrafficLevel, getTimeBasedTraffic } = require('../utils/traffic.util')
const { CACHE_TTL } = require('../config/env')
const logger = require('../utils/logger')

// Cache routes for CACHE_TTL seconds
const cache = new NodeCache({ stdTTL: CACHE_TTL, checkperiod: 10 })

/**
 * Calculate the best route between two locations
 */
function calculateRoute(source, destination) {
  // Validate
  if (!isValidLocation(source))      throw new ValidationError(`Unknown location: "${source}"`)
  if (!isValidLocation(destination)) throw new ValidationError(`Unknown location: "${destination}"`)
  if (source === destination)        throw new ValidationError('Source and destination must be different')

  const cacheKey = `route:${source}:${destination}`
  const cached   = cache.get(cacheKey)
  if (cached) {
    logger.debug(`Cache hit: ${cacheKey}`)
    return { ...cached, cached: true }
  }

  const graph     = buildGraph()
  const baseGraph = buildBaseGraph()
  const result    = dijkstra(graph, source, destination)

  if (!result) throw new NotFoundError(`No route found between "${source}" and "${destination}"`)

  // Get base (unweighted) distance for accurate time estimation
  const baseResult    = dijkstra(baseGraph, source, destination)
  const baseDistance  = baseResult ? baseResult.distance : result.distance
  const trafficLevel  = routeTrafficLevel(baseDistance, result.distance)
  const estimatedTime = estimateTime(baseDistance, trafficLevel)
  const currentTraffic = getTimeBasedTraffic()

  const response = {
    path:        result.path,
    distance:    result.distance,
    baseDistance,
    time:        estimatedTime,
    traffic:     trafficLevel,
    trafficColor: currentTraffic.color,
    hops:        result.path.length - 1,
    cached:      false,
    timestamp:   new Date().toISOString(),
  }

  cache.set(cacheKey, response)
  return response
}

/**
 * Get multiple alternative routes
 */
function calculateAlternativeRoutes(source, destination, k = 3) {
  if (!isValidLocation(source))      throw new ValidationError(`Unknown location: "${source}"`)
  if (!isValidLocation(destination)) throw new ValidationError(`Unknown location: "${destination}"`)
  if (source === destination)        throw new ValidationError('Source and destination must be different')

  const cacheKey = `routes:${source}:${destination}:${k}`
  const cached   = cache.get(cacheKey)
  if (cached) return { routes: cached, cached: true }

  const graph     = buildGraph()
  const baseGraph = buildBaseGraph()
  const paths     = kShortestPaths(graph, source, destination, k)

  if (!paths.length) throw new NotFoundError(`No routes found between "${source}" and "${destination}"`)

  const routes = paths.map((r, i) => {
    const baseResult   = dijkstra(baseGraph, source, destination)
    const baseDistance = baseResult ? baseResult.distance : r.distance
    const traffic      = routeTrafficLevel(baseDistance, r.distance)
    return {
      rank:        i + 1,
      path:        r.path,
      distance:    r.distance,
      time:        estimateTime(baseDistance, traffic),
      traffic,
      hops:        r.path.length - 1,
    }
  })

  cache.set(cacheKey, routes)
  return { routes, cached: false, timestamp: new Date().toISOString() }
}

function clearCache() { cache.flushAll() }

// Custom error classes
class ValidationError extends Error {
  constructor(msg) { super(msg); this.name = 'ValidationError'; this.status = 400 }
}
class NotFoundError extends Error {
  constructor(msg) { super(msg); this.name = 'NotFoundError'; this.status = 404 }
}

module.exports = { calculateRoute, calculateAlternativeRoutes, clearCache, ValidationError, NotFoundError }
