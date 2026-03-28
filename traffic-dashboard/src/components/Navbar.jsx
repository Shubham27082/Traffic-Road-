import { useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const titles = {
  '/':          { title: 'Home',             sub: 'Welcome to Smart Traffic Routing' },
  '/map':       { title: 'Live Map',         sub: 'Real-time route visualization'    },
  '/dashboard': { title: 'Dashboard',        sub: 'Traffic analytics & insights'     },
}

export default function Navbar() {
  const { pathname } = useLocation()
  const { routeData } = useApp()
  const info = titles[pathname] || titles['/']

  return (
    <header className="h-14 glass border-b border-dark-600/50 flex items-center justify-between px-6 shrink-0 z-30">
      <div>
        <h1 className="text-white font-bold text-base leading-tight">{info.title}</h1>
        <p className="text-slate-500 text-xs">{info.sub}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Live indicator */}
        <div className="hidden sm:flex items-center gap-2 bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-full">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse-slow" />
          <span className="text-green-400 text-xs font-medium">Live</span>
        </div>

        {/* Route summary pill */}
        {routeData && (
          <div className="hidden md:flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1.5 rounded-full">
            <span className="text-cyan-400 text-xs">📍 {routeData.source} → {routeData.destination}</span>
          </div>
        )}

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
          AD
        </div>
      </div>
    </header>
  )
}
