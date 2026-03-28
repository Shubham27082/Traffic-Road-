import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../context/AppContext'

const links = [
  { to: '/',          icon: '🏠', label: 'Home'      },
  { to: '/map',       icon: '🗺️',  label: 'Live Map'  },
  { to: '/dashboard', icon: '📊', label: 'Dashboard' },
]

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen, dark, setDark } = useApp()

  return (
    <motion.aside
      animate={{ width: sidebarOpen ? 220 : 64 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="h-screen glass border-r border-dark-600/50 flex flex-col z-40 shrink-0 overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-dark-600/50">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
          🚦
        </div>
        <AnimatePresence>
          {sidebarOpen && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="text-white font-bold text-sm whitespace-nowrap overflow-hidden"
            >
              TrafficRoute
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Nav links */}
      <nav className="flex-1 py-4 flex flex-col gap-1 px-2">
        {links.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group
               ${isActive
                 ? 'bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30'
                 : 'text-slate-400 hover:text-white hover:bg-dark-700'}`
            }
          >
            <span className="text-lg shrink-0">{icon}</span>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="whitespace-nowrap overflow-hidden"
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      {/* Bottom controls */}
      <div className="px-2 pb-4 flex flex-col gap-2 border-t border-dark-600/50 pt-3">
        {/* Dark/light toggle */}
        <button
          onClick={() => setDark(d => !d)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-dark-700 transition-all w-full"
        >
          <span className="text-lg shrink-0">{dark ? '☀️' : '🌙'}</span>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="whitespace-nowrap overflow-hidden">
                {dark ? 'Light Mode' : 'Dark Mode'}
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* Collapse toggle */}
        <button
          onClick={() => setSidebarOpen(o => !o)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-dark-700 transition-all w-full"
        >
          <span className="text-lg shrink-0">{sidebarOpen ? '◀' : '▶'}</span>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="whitespace-nowrap overflow-hidden">
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  )
}
