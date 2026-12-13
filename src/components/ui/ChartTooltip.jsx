import { cn } from '../../lib/cn'

function dotClass(entry) {
  if (entry.color === '#059669' || entry.name === 'Resolved') return 'bg-emerald-600'
  if (entry.color === '#d97706' || entry.name === 'Open Queue' || entry.name === 'Pending') return 'bg-amber-500'
  if (entry.color === '#f59e0b' || entry.name === 'Avg Rating') return 'bg-amber-400'
  if (entry.color === '#e11d48' || entry.name === 'Escalated') return 'bg-rose-600'
  if (entry.color === '#7c3aed' || entry.name === 'In Progress') return 'bg-violet-600'
  if (entry.color === '#64748b' || entry.name === 'Closed') return 'bg-slate-500'
  return 'bg-royal-700'
}

export function ChartTooltip({ active, payload, label, valueSuffix = '' }) {
  if (!active || !payload || !payload.length) return null

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2.5 shadow-lg backdrop-blur-xs">
      {label && <p className="mb-1.5 text-xs font-bold text-slate-800">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 font-medium text-slate-600">
              <span className={cn('h-2 w-2 rounded-full', dotClass(entry))} />
              {entry.name}
            </span>
            <span className="font-bold text-slate-900">
              {entry.value}
              {valueSuffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
