export default function Dropdown({ label, value, onChange, options, icon }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
        {icon && <span>{icon}</span>}{label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full appearance-none bg-dark-800 border border-dark-600 hover:border-cyan-500/50 focus:border-cyan-500 text-slate-200 text-sm rounded-xl px-4 py-2.5 pr-9 outline-none transition-all cursor-pointer shadow-inner"
        >
          <option value="">— Select —</option>
          {options.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none text-xs">▼</span>
      </div>
    </div>
  )
}
