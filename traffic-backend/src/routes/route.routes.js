'use strict'
const router = require('express').Router()
const ctrl   = require('../controllers/route.controller')
const { validateRouteQuery } = require('../middleware/validate.middleware')

// ─── Route endpoints ──────────────────────────────────────────────────────────
// GET /api/route?source=BTM&destination=Whitefield
router.get('/route',              validateRouteQuery, ctrl.getRoute)

// GET /api/routes/alternatives?source=BTM&destination=Whitefield&k=3
router.get('/routes/alternatives', validateRouteQuery, ctrl.getAlternativeRoutes)

// ─── Data endpoints ───────────────────────────────────────────────────────────
// GET /api/locations
router.get('/locations', ctrl.getLocationsHandler)

// GET /api/graph
router.get('/graph', ctrl.getGraph)

// GET /api/traffic/current
router.get('/traffic/current', ctrl.getCurrentTraffic)

// ─── Admin endpoints ──────────────────────────────────────────────────────────
// POST /api/cache/clear
router.post('/cache/clear', ctrl.clearCacheHandler)

module.exports = router
