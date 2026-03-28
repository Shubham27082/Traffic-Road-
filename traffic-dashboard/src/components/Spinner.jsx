import { motion } from 'framer-motion'

export default function Spinner({ size = 'md', label = 'Calculating route...' }) {
  const s = size === 'sm' ? 'w-5 h-5' : 'w-10 h-10'
  return (
    <div className="flex flex-col items-center gap-3">
      <motion.div
        className={`${s} rounded-full border-2 border-dark-600 border-t-cyan-400`}
        animate={{ rotate: 360 }}
        transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}
      />
      {label && <p className="text-slate-400 text-sm">{label}</p>}
    </div>
  )
}
