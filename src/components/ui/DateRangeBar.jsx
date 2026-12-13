import { AlertCircle, CalendarRange } from 'lucide-react'
import { DATE_PRESETS } from '../../hooks/useDateRange'
import { cn } from '../../lib/cn'

export function DateRangeBar({ preset, from, to, selectPreset, selectFrom, selectTo, range, rightSlot }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <CalendarRange className="h-3.5 w-3.5 text-royal-700" />
            Window
          </span>
          {DATE_PRESETS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => selectPreset(id)}
              className={cn(
                'rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer',
                preset === id
                  ? 'bg-royal-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-medium">From</span>
            <input
              type="date"
              value={from}
              onChange={(event) => selectFrom(event.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-royal-700 focus:bg-white focus:ring-2 focus:ring-royal-700/15"
            />
          </label>
          <label className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-medium">To</span>
            <input
              type="date"
              value={to}
              onChange={(event) => selectTo(event.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-royal-700 focus:bg-white focus:ring-2 focus:ring-royal-700/15"
            />
          </label>
          {rightSlot}
        </div>
      </div>

      {range.invalid && (
        <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          Start date must be on or before the end date. Select a valid window or click a preset.
        </div>
      )}
    </div>
  )
}
