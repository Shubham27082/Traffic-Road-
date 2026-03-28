import { useState, useRef } from 'react'
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet'
import { motion, AnimatePresence } from 'framer-motion'
import L from 'leaflet'
import Dropdown from '../components/Dropdown'
import Spinner  from '../components/Spinner'
import { useApp } from '../context/AppContext'

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Indian city coordinates
const CITIES = [
  { label: 'New Delhi',  value: 'delhi',     lat: 28.6139, lng: 77.2090 },
  { label: 'Mumbai',     value: 'mumbai',    lat: 19.0760, lng: 72.8777 },
  { label: 'Bangalore',  value: 'bangalore', lat: 12.9716, lng: 77.5946 },
  { label: 'Chennai',    value: 'chennai',   lat: 13.0827, lng: 80.2707 },
  { label: 'Hyderabad',  value: 'hyderabad', lat: 17.3850, lng: 78.4867 },
  { label: 'Kolkata',    value: 'kolkata',   lat: 22.5726, lng: 88.3639 },
  { label: 'Pune',       value: 'pune',      lat: 18.5204, lng: 73.8567 },
  { label: 'Ahmedabad',  value: 'ahmedabad', lat: 23.0225, lng: 72.5714 },
  { label: 'Jaipur',     value: 'jaipur',    lat: 26.9124, lng: 75.7873 },
  { label: 'Surat',      value: 'surat',     lat: 21.1702, lng: 72.8311 },
]

const TRAFFIC_COLORS = { low: '#22c55e', medium: '#eab308', high: '#ef4444' }

function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))).toFixed(1)
}

function FlyTo({ coords }) {
  const map = useMap()
  if (coords) map.flyToBounds(coords, { padding: [60, 60], duration: 1.2 })
  return null
}

export default function MapPage() {
  const { setRouteData, addToast } = useApp()
  const [src,      setSrc]      = useState('')
  const [dst,      setDst]      = useState('')
  const [loading,  setLoading]  = useState(false)
  const [route,    setRoute]    = useState(null)
  const [traffic,  setTraffic]  = useState(null)
  const [bounds,   setBounds]   = useState(null)

  const findRoute = async () => {
    if (!src || !dst)        { addToast('Please select both source and destination', 'warning'); return }
    if (src === dst)         { addToast('Source and destination cannot be the same', 'error');   return }

    setLoading(true)
    setRoute(null)

    // Simulate API call
    await new Promise(r => setTimeout(r, 1500))

    const srcCity = CITIES.find(c => c.value === src)
    const dstCity = CITIES.find(c => c.value === dst)
    const dist    = haversine(srcCity.lat, srcCity.lng, dstCity.lat, dstCity.lng)
    const levels  = ['low', 'medium', 'high']
    const trafficLevel = levels[Math.floor(Math.random() * 3)]
    const speed   = trafficLevel === 'low' ? 80 : trafficLevel === 'medium' ? 50 : 30
    const time    = ((dist / speed) * 60).toFixed(0)

    // Generate intermediate waypoints for curved route
    const midLat = (srcCity.lat + dstCity.lat) / 2 + (Math.random() - 0.5) * 2
    const midLng = (srcCity.lng + dstCity.lng) / 2 + (Math.random() - 0.5) * 2
    const coords  = [
      [srcCity.lat, srcCity.lng],
      [midLat, midLng],
      [dstCity.lat, dstCity.lng],
    ]

    const result = { source: srcCity.label, destination: dstCity.label, distance: dist, time, trafficLevel, coords, srcCity, dstCity }
    setRoute(result)
    setTraffic(trafficLevel)
    setBounds(coords)
    setRouteData(result)
    setLoading(false)
    addToast(`Route found! ${dist} km · ${time} min`, 'success')
  }

  const trafficColor = traffic ? TRAFFIC_COLORS[traffic] : '#38bdf8'

  return (
    <div className="relative w-full h-full">
      {/* Map */}
      <MapContainer
        center={[20.5937, 78.9629]}
        zoom={5}
        className="w-full h-full z-0"
        zoomControl={true}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {route && (
          <>
            <Polyline
              positions={route.coords}
              pathOptions={{ color: trafficColor, weight: 5, opacity: 0.9, dashArray: traffic === 'high' ? '10 6' : undefined }}
            />
            <Marker position={[route.srcCity.lat, route.srcCity.lng]}>
              <Popup><b>{route.source}</b><br/>Start point</Popup>
            </Marker>
            <Marker position={[route.dstCity.lat, route.dstCity.lng]}>
              <Popup><b>{route.destination}</b><br/>End point</Popup>
            </Marker>
            <FlyTo coords={bounds} />
          </>
        )}
      </MapContainer>

      {/* Floating control panel */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-4 left-4 z-[1000] glass rounded-2xl p-5 w-72 shadow-2xl"
      >
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl">🚦</span>
          <h2 className="text-white font-bold text-sm">Route Planner</h2>
        </div>

        <div className="flex flex-col gap-3">
          <Dropdown
            label="Source" icon="📍"
            value={src} onChange={setSrc}
            options={CITIES.map(c => ({ value: c.value, label: c.label }))}
          />
          <Dropdown
            label="Destination" icon="🏁"
            value={dst} onChange={setDst}
            options={CITIES.map(c => ({ value: c.value, label: c.label }))}
          />

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={findRoute}
            disabled={loading}
            className="w-full mt-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold py-2.5 rounded-xl text-sm shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? <Spinner size="sm" label="" /> : <><span>🔍</span> Find Route</>}
          </motion.button>
        </div>

        {/* Route result */}
        <AnimatePresence>
          {route && !loading && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-dark-600/60 flex flex-col gap-2"
            >
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-dark-800/80 rounded-xl p-3 text-center">
                  <p className="text-cyan-400 font-bold text-lg">{route.distance} km</p>
                  <p className="text-slate-500 text-xs">Distance</p>
                </div>
                <div className="bg-dark-800/80 rounded-xl p-3 text-center">
                  <p className="text-blue-400 font-bold text-lg">{route.time} min</p>
                  <p className="text-slate-500 text-xs">Est. Time</p>
                </div>
              </div>
              <div className="bg-dark-800/80 rounded-xl p-3 flex items-center justify-between">
                <span className="text-slate-400 text-xs">Traffic Level</span>
                <span className="text-xs font-semibold px-2 py-1 rounded-full capitalize"
                  style={{ background: trafficColor + '22', color: trafficColor, border: `1px solid ${trafficColor}44` }}>
                  {route.trafficLevel}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Traffic legend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="absolute bottom-6 left-4 z-[1000] glass rounded-2xl px-4 py-3 shadow-xl"
      >
        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Traffic Legend</p>
        <div className="flex flex-col gap-1.5">
          {[['#22c55e','Low — Free flow'],['#eab308','Medium — Moderate'],['#ef4444','High — Congested']].map(([color, label]) => (
            <div key={color} className="flex items-center gap-2">
              <div className="w-8 h-1.5 rounded-full" style={{ background: color }} />
              <span className="text-xs text-slate-400">{label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Loading overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-[999] bg-black/40 backdrop-blur-sm flex items-center justify-center"
          >
            <div className="glass rounded-2xl p-8">
              <Spinner label="Calculating optimal route..." />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
