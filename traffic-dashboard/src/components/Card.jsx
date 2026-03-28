import { motion } from 'framer-motion'

export default function Card({ icon, label, value, sub, accent = 'cyan', index = 0 }) {
  const accents = {
    cyan:   { ring: 'ring-cyan-500/20',   icon: 'bg-cyan-500/10 text-cyan-400',   val: 'text-cyan-400',   bar: 'bg-cyan-500' },
    green:  { ring: 'ring-green-500/20',  icon: 'bg-green-500/10 text-green-400', val: 'text-green-400',  bar: 'bg-green-500' },
    yellow: { ring: 'ring-yellow-500/20', icon: 'bg-yellow-500/10 text-yellow-400',val: 'text-yellow-400', bar: 'bg-yellow-500' },
    red:    { ring: 'ring-red-500/20',    icon: 'bg-red-500/10 text-red-400',     val: 'text-red-400',    bar: 'bg-red-500' },
    blue:   { ring: 'ring-blue-500/20',   icon: 'bg-blue-500/10 text-blue-400',   val: 'text-blue-400',   bar: 'bg-blue-500' },
  }
  const a = accents[accent] || accents.cyan

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ y: -4, scale: 1.01 }}
      className={`glass rounded-2xl p-5 ring-1 ${a.ring} hover:shadow-xl hover:shadow-black/30 transition-all cursor-default`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${a.icon}`}>
          {icon}
        </div>
        <div className={`h-1.5 w-16 rounded-full ${a.bar} opacity-60`} />
      </div>
      <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-3xl font-bold ${a.val} mb-1`}>{value}</p>
      {sub && <p className="text-slate-500 text-xs">{sub}</p>}
    </motion.div>
  )
}
