'use strict'
const mongoose = require('mongoose')

const routeLogSchema = new mongoose.Schema({
  source:      { type: String, required: true, trim: true },
  destination: { type: String, required: true, trim: true },
  path:        [{ type: String }],
  distance:    { type: Number },
  time:        { type: Number },
  traffic:     { type: String, enum: ['Low', 'Medium', 'High'] },
  ip:          { type: String },
  userAgent:   { type: String },
}, { timestamps: true })

routeLogSchema.index({ source: 1, destination: 1 })
routeLogSchema.index({ createdAt: -1 })

module.exports = mongoose.model('RouteLog', routeLogSchema)
