'use strict'

/**
 * Traffic factors and thresholds
 */
const TRAFFIC = {
  LOW:    { factor: 1.0,  label: 'Low',    speedKmh: 60, color: 'green'  },
  MEDIUM: { factor: 1.5,  label: 'Medium', speedKmh: 40, color: 'yellow' },
  HIGH:   { factor: 2.0,  label: 'High',   speedKmh: 20, color: 'red'    },
}

/**
 * Get traffic level based on current hour (time-based simulation)
 * Peak hours: 8-10 AM, 5-8 PM → High
 * Near-peak:  7-8 AM, 10-11 AM, 4-5 PM → Medium
 * Off-peak:   rest → Low
 */
function getTimeBasedTraffic() {
  const hour = new Date().getHours()
  if ((hour >= 8 && hour < 10) || (hour >= 17 && hour < 20)) return TRAFFIC.HIGH
  if ((hour >= 7 && hour < 8)  || (hour >= 10 && hour < 11) || (hour >= 16 && hour < 17)) return TRAFFIC.MEDIUM
  return TRAFFIC.LOW
}

/**
 * Get traffic for a specific edge (can be overridden per-edge)
 * @param {number} baseFactor - edge-specific base factor
 * @returns traffic info object
 */
function getEdgeTraffic(baseFactor = 1.0) {
  const time = getTimeBasedTraffic()
  const combined = baseFactor * time.factor

  if (combined >= 1.8) return TRAFFIC.HIGH
  if (combined >= 1.3) return TRAFFIC.MEDIUM
  return TRAFFIC.LOW
}

/**
 * Calculate effective weight for an edge
 * @param {number} baseDistance  km
 * @param {number} trafficFactor multiplier
 * @returns {number} effective weight
 */
function calcWeight(baseDistance, trafficFactor) {
  return parseFloat((baseDistance * trafficFactor).toFixed(3))
}

/**
 * Estimate travel time in minutes
 * @param {number} distanceKm
 * @param {string} trafficLabel  Low | Medium | High
 * @returns {number} minutes
 */
function estimateTime(distanceKm, trafficLabel) {
  const speed = TRAFFIC[trafficLabel.toUpperCase()]?.speedKmh || 40
  return parseFloat(((distanceKm / speed) * 60).toFixed(1))
}

/**
 * Determine overall traffic level for a route
 * based on total weighted vs base distance ratio
 */
function routeTrafficLevel(baseDistance, weightedDistance) {
  const ratio = weightedDistance / baseDistance
  if (ratio >= 1.8) return 'High'
  if (ratio >= 1.3) return 'Medium'
  return 'Low'
}

module.exports = {
  TRAFFIC,
  getTimeBasedTraffic,
  getEdgeTraffic,
  calcWeight,
  estimateTime,
  routeTrafficLevel,
}
