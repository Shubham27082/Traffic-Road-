import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../context/AppContext'

const icons = { info: 'ℹ️', success: '✅', error: '❌', warning: '⚠️' }
const colors = {
  info:    'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
  success: 'border-green-500/40 bg-green-500/10 text-green-300',
  error:   'border-red-500/40 bg-red-500/10 text-red-300',
  warning: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-300',
}

export default function Toast() {
  const { toasts } = useApp()
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 60 }}
            className={`glass rounded-xl px-4 py-3 flex items-center gap-3 text-sm border shadow-xl min-w-[240px] ${colors[t.type]}`}
          >
            <span>{icons[t.type]}</span>
            <span>{t.msg}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
