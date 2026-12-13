import { ArrowDownRight, ArrowUpRight, Clock, ShieldAlert, Star } from 'lucide-react'
import { PRIORITY_META, statusMeta } from '../../data/constants'
import { isWithinSla, slaLabel } from '../../lib/analytics'
import { cn } from '../../lib/cn'

export function StatusBadge({ status, size = 'sm' }) {
  const meta = statusMeta(status)
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset whitespace-nowrap',
        size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        meta.badge,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
      {status}
    </span>
  )
}

export function PriorityBadge({ priority, size = 'sm' }) {
  const cls = PRIORITY_META[priority] || PRIORITY_META.Medium
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md font-semibold ring-1 ring-inset whitespace-nowrap',
        size === 'xs' ? 'px-1.5 py-0.5 text-[11px]' : 'px-2 py-0.5 text-xs',
        cls,
      )}
    >
      {priority}
    </span>
  )
}

export function SlaBadge({ complaint }) {
  const ok = isWithinSla(complaint)
  const label = slaLabel(complaint)
  const isDone = complaint.status === 'Resolved' || complaint.status === 'Closed'

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap',
        ok
          ? isDone
            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
            : 'bg-sky-50 text-sky-700 ring-sky-200'
          : 'bg-rose-50 text-rose-700 ring-rose-200',
      )}
    >
      {ok ? <Clock className="h-3 w-3 shrink-0" /> : <ShieldAlert className="h-3 w-3 shrink-0" />}
      {label}
    </span>
  )
}

export function StarRating({ rating, size = 'sm' }) {
  const val = Math.round(Number(rating) || 0)
  const iconCls = size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5'
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            iconCls,
            star <= val ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-300',
          )}
        />
      ))}
    </div>
  )
}

export function DeltaBadge({ delta, suffix = 'vs prior period' }) {
  if (delta === null || delta === undefined) {
    return <span className="text-xs text-slate-400">New window</span>
  }
  const positive = delta >= 0
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-xs font-semibold',
        positive ? 'text-emerald-600' : 'text-rose-600',
      )}
    >
      {positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
      {Math.abs(delta)}% <span className="font-normal text-slate-500 ml-0.5">{suffix}</span>
    </span>
  )
}
