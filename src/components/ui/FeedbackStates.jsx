import { Inbox } from 'lucide-react'

export function EmptyState({ icon: Icon = Inbox, title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-royal-700 shadow-sm ring-1 ring-slate-200">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">{description}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-royal-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-royal-800 cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export function SkeletonTable({ rows = 6 }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="grid grid-cols-12 items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 animate-pulse"
        >
          <div className="col-span-2 h-3.5 rounded bg-slate-200" />
          <div className="col-span-3 h-3.5 rounded bg-slate-200" />
          <div className="col-span-2 h-3.5 rounded bg-slate-200" />
          <div className="col-span-2 h-5 rounded-full bg-slate-200" />
          <div className="col-span-2 h-5 rounded-full bg-slate-200" />
          <div className="col-span-1 h-3.5 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  )
}
