import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const features = [
  { icon: '🗺️',  title: 'Live Map',         desc: 'Interactive map with real-time route visualization and traffic overlays.',  link: '/map'       },
  { icon: '📊', title: 'Analytics',         desc: 'Detailed traffic analytics, route history, and performance metrics.',        link: '/dashboard' },
  { icon: '🚦', title: 'Traffic Levels',    desc: 'Color-coded traffic indicators: green, yellow, and red for easy reading.',   link: '/map'       },
  { icon: '⚡', title: 'Fast Routing',      desc: 'Optimized pathfinding algorithm for the fastest and safest routes.',         link: '/map'       },
]

export default function HomePage() {
  const navigate = useNavigate()
  return (
    <div className="h-full overflow-y-auto flex flex-col items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12 max-w-2xl"
      >
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-4xl mx-auto mb-6 shadow-2xl shadow-cyan-500/30">
          🚦
        </div>
        <h1 className="text-4xl font-extrabold text-white mb-4 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
          Smart Traffic Routing
        </h1>
        <p className="text-slate-400 text-lg leading-relaxed">
          Real-time intelligent routing system with live traffic analysis, optimized pathfinding, and interactive map visualization.
        </p>
        <div className="flex gap-3 justify-center mt-8">
          <motion.button
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/map')}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold px-8 py-3 rounded-2xl shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all"
          >
            🗺️ Open Map
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/dashboard')}
            className="glass border border-dark-600 text-slate-300 hover:text-white font-semibold px-8 py-3 rounded-2xl transition-all"
          >
            📊 Dashboard
          </motion.button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-4xl">
        {features.map(({ icon, title, desc, link }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ y: -6 }}
            onClick={() => navigate(link)}
            className="glass rounded-2xl p-5 cursor-pointer hover:border-cyan-500/30 transition-all hover:shadow-xl hover:shadow-cyan-500/10"
          >
            <div className="text-3xl mb-3">{icon}</div>
            <h3 className="text-white font-semibold mb-2">{title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
