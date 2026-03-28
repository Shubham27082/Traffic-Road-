'use strict'

/**
 * Sanitize a string input — strip special chars, trim, normalize
 */
function sanitize(str) {
  if (typeof str !== 'string') return ''
  return str.trim().replace(/[<>{}|\\^`]/g, '').slice(0, 100)
}

/**
 * Validate route query params middleware
 */
function validateRouteQuery(req, res, next) {
  const source      = sanitize(req.query.source      || '')
  const destination = sanitize(req.query.destination || '')

  if (!source)      return res.status(400).json({ success: false, error: { message: '"source" query param is required' } })
  if (!destination) return res.status(400).json({ success: false, error: { message: '"destination" query param is required' } })

  // Attach sanitized values
  req.query.source      = source
  req.query.destination = destination
  next()
}

module.exports = { validateRouteQuery, sanitize }
