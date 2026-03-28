import { motion } from 'framer-motion'
import Card from '../components/Card'
import { useApp } from '../context/AppContext'

const TRAFFIC_ACCENT = { low: 'green', medium: 'yellow', high: 'red' }

const MOCK_HISTORY = [
  { src: 'Delhi',     dst: 'Jaipur',    dist: '281 km', time: '4h 12m', traffic: 'low'    },
  { src: 'Mumbai',    dst: 'Pune',      dist: '149 km', time: '2h 45m', traffic: 'medium' },
  { src: 'Bangalore', dst: 'Chennai',   dist: '346 km', time: '6h 10m', traffic: 'high'   },
  { src: 'Hyderabad', dst: 'Bangalore', dist: '570 km', time: '8h 30m', traffic: 'medium' },
]

const TRAFFIC_STATS = [
  { label: 'Low',    pct: 45, color: '#22c55e' },
  { label: 'Medium', pct: 35, color: '#eab308' },
  { label: 'High',   pct: 20, color: '#ef4444' },
]

export default function DashboardPage() {
  const { routeData } = useApp()

  const cards = routeData ? [
    { icon: '📍', label: 'Distance',      value: `${routeData.distance} km`, sub: `${routeData.source} → ${routeData.destination}`, accent: 'cyan',   index: 0 },
    { icon: '⏱️', label: 'Est. Time',     value: `${routeData.time} min`,    sub: 'Based on current traffic',                        accent: 'blue',   index: 1 },
    { icon: '🚦', label: 'Traffic Level', value: routeData.trafficLevel,     sub: 'Current road condition',                          accent: TRAFFIC_ACCENT[routeData.trafficLevel], index: 2 },
    { icon: '🛣️', label: 'Route Status',  value: 'Active',                   sub: 'Route calculated successfully',                   accent: 'green',  index: 3 },
  ] : [
    { icon: '📍', label: 'Distance',      value: '—',      sub: 'No route calculated yet', accent: 'cyan',   index: 0 },
    { icon: '⏱️', label: 'Est. Time',     value: '—',      sub: 'No route calculated yet', accent: 'blue',   index: 1 },
    { icon: '🚦', label: 'Traffic Level', value: '—',      sub: 'No route calculated yet', accent: 'yellow', index: 2 },
    { icon: '🛣️', label: 'Route Status',  value: 'Idle',   sub: 'Go to Map to find route', accent: 'green',  index: 3 },
  ]

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="text-white font-bold text-xl">Traffic Analytics</h2>
          <p className="text-slate-500 text-sm mt-1">
            {routeData ? `Showing data for ${routeData.source} → ${routeData.destination}` : 'Calculate a route on the Map page to see live data'}
          </p>
        </motion.div>

        {/* Metric cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c, i) => <Card key={i} {...c} />)}
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Traffic distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="glass rounded-2xl p-5"
          >
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <span>📊</span> Traffic Distribution
            </h3>
            <div className="flex flex-col gap-3">
              {TRAFFIC_STATS.map(({ label, pct, color }) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400">{label}</span>
                    <span style={{ color }} className="font-semibold">{pct}%</span>
                  </div>
                  <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: 0.3 }}
                      className="h-full rounded-full"
                      style={{ background: color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent routes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="glass rounded-2xl p-5"
          >
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <span>🕐</span> Recent Routes
            </h3>
            <div className="flex flex-col gap-2">
              {MOCK_HISTORY.map((r, i) => {
                const tColor = { low: '#22c55e', medium: '#eab308', high: '#ef4444' }[r.traffic]
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * i + 0.3 }}
                    className="flex items-center justify-between bg-dark-800/60 rounded-xl px-3 py-2.5 hover:bg-dark-700/60 transition-colors"
                  >
                    <div>
                      <p className="text-slate-200 text-xs font-medium">{r.src} → {r.dst}</p>
                      <p className="text-slate-500 text-xs">{r.dist} · {r.time}</p>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full capitalize font-medium"
                      style={{ background: tColor + '22', color: tColor, border: `1px solid ${tColor}44` }}>
                      {r.traffic}
                    </span>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        </div>

        {/* System stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass rounded-2xl p-5"
        >
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <span>⚡</span> System Status
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'API Status',    value: 'Online',  color: '#22c55e', icon: '🟢' },
              { label: 'Map Service',   value: 'Active',  color: '#22c55e', icon: '🗺️'  },
              { label: 'Data Refresh',  value: 'Live',    color: '#38bdf8', icon: '🔄' },
              { label: 'Uptime',        value: '99.9%',   color: '#a78bfa', icon: '📈' },
            ].map(({ label, value, color, icon }) => (
              <div key={label} className="bg-dark-800/60 rounded-xl p-3 text-center">
                <p className="text-xl mb-1">{icon}</p>
                <p className="font-semibold text-sm" style={{ color }}>{value}</p>
                <p className="text-slate-500 text-xs">{label}</p>
              </div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  )
}
