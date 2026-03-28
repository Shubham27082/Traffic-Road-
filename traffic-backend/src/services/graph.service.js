'use strict'
const { calcWeight, getEdgeTraffic } = require('../utils/traffic.util')

/**
 * Bangalore road network
 * Each edge: { to, baseDistance (km), trafficFactor }
 * Graph is bidirectional — both directions added
 */
const BANGALORE_EDGES = [
  // BTM Layout connections
  { from: 'BTM',           to: 'Koramangala',   baseDistance: 3.2,  trafficFactor: 1.5 },
  { from: 'BTM',           to: 'SilkBoard',     baseDistance: 2.8,  trafficFactor: 2.0 },
  { from: 'BTM',           to: 'Jayanagar',     baseDistance: 4.1,  trafficFactor: 1.2 },

  // SilkBoard — major junction
  { from: 'SilkBoard',     to: 'ElectronicCity', baseDistance: 8.5, trafficFactor: 2.0 },
  { from: 'SilkBoard',     to: 'Koramangala',    baseDistance: 3.5, trafficFactor: 1.8 },
  { from: 'SilkBoard',     to: 'HSRLayout',      baseDistance: 2.2, trafficFactor: 1.3 },

  // Electronic City
  { from: 'ElectronicCity', to: 'Marathahalli',  baseDistance: 14.0, trafficFactor: 1.5 },
  { from: 'ElectronicCity', to: 'HSRLayout',     baseDistance: 9.0,  trafficFactor: 1.4 },

  // Koramangala
  { from: 'Koramangala',   to: 'Indiranagar',   baseDistance: 5.0,  trafficFactor: 1.6 },
  { from: 'Koramangala',   to: 'HSRLayout',     baseDistance: 3.8,  trafficFactor: 1.3 },
  { from: 'Koramangala',   to: 'MGRoad',        baseDistance: 6.5,  trafficFactor: 1.7 },

  // Indiranagar
  { from: 'Indiranagar',   to: 'Marathahalli',  baseDistance: 8.0,  trafficFactor: 1.5 },
  { from: 'Indiranagar',   to: 'MGRoad',        baseDistance: 4.2,  trafficFactor: 1.8 },
  { from: 'Indiranagar',   to: 'Whitefield',    baseDistance: 16.0, trafficFactor: 1.6 },

  // Marathahalli
  { from: 'Marathahalli',  to: 'Whitefield',    baseDistance: 7.5,  trafficFactor: 1.4 },
  { from: 'Marathahalli',  to: 'KRPuram',       baseDistance: 5.5,  trafficFactor: 1.3 },

  // Whitefield
  { from: 'Whitefield',    to: 'KRPuram',       baseDistance: 9.0,  trafficFactor: 1.2 },
  { from: 'Whitefield',    to: 'ITPL',          baseDistance: 3.0,  trafficFactor: 1.3 },

  // MG Road
  { from: 'MGRoad',        to: 'Shivajinagar',  baseDistance: 2.5,  trafficFactor: 1.9 },
  { from: 'MGRoad',        to: 'Jayanagar',     baseDistance: 7.0,  trafficFactor: 1.5 },

  // Others
  { from: 'HSRLayout',     to: 'Jayanagar',     baseDistance: 5.5,  trafficFactor: 1.2 },
  { from: 'KRPuram',       to: 'Shivajinagar',  baseDistance: 12.0, trafficFactor: 1.4 },
  { from: 'ITPL',          to: 'KRPuram',       baseDistance: 4.5,  trafficFactor: 1.2 },
  { from: 'Shivajinagar',  to: 'Jayanagar',     baseDistance: 6.0,  trafficFactor: 1.3 },
]

// All unique location nodes
const LOCATIONS = [...new Set(BANGALORE_EDGES.flatMap(e => [e.from, e.to]))].sort()

/**
 * Build weighted adjacency list from edge definitions
 * Applies current traffic factors to compute effective weights
 */
function buildGraph() {
  const graph = {}

  // Init all nodes
  for (const loc of LOCATIONS) graph[loc] = []

  for (const edge of BANGALORE_EDGES) {
    const traffic = getEdgeTraffic(edge.trafficFactor)
    const weight  = calcWeight(edge.baseDistance, traffic.factor)

    // Bidirectional
    graph[edge.from].push({ to: edge.to,   weight, baseDistance: edge.baseDistance, trafficFactor: edge.trafficFactor })
    graph[edge.to].push  ({ to: edge.from, weight, baseDistance: edge.baseDistance, trafficFactor: edge.trafficFactor })
  }

  return graph
}

/**
 * Get base-distance-only graph (no traffic multiplier)
 * Used to calculate raw distance for time estimation
 */
function buildBaseGraph() {
  const graph = {}
  for (const loc of LOCATIONS) graph[loc] = []

  for (const edge of BANGALORE_EDGES) {
    graph[edge.from].push({ to: edge.to,   weight: edge.baseDistance })
    graph[edge.to].push  ({ to: edge.from, weight: edge.baseDistance })
  }
  return graph
}

function getLocations() { return LOCATIONS }

function isValidLocation(loc) { return LOCATIONS.includes(loc) }

module.exports = { buildGraph, buildBaseGraph, getLocations, isValidLocation, BANGALORE_EDGES }
