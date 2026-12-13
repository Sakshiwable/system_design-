import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { usePortal } from '../../context/portalContext'
import { cn } from '../../lib/cn'

const STYLES = {
  success: {
    wrap: 'border-emerald-200 bg-white text-slate-900',
    icon: 'bg-emerald-50 text-emerald-600',
    Icon: CheckCircle2,
  },
  error: {
    wrap: 'border-rose-200 bg-white text-slate-900',
    icon: 'bg-rose-50 text-rose-600',
    Icon: XCircle,
  },
  warning: {
    wrap: 'border-amber-200 bg-white text-slate-900',
    icon: 'bg-amber-50 text-amber-600',
    Icon: AlertTriangle,
  },
  info: {
    wrap: 'border-sky-200 bg-white text-slate-900',
    icon: 'bg-sky-50 text-sky-600',
    Icon: Info,
  },
}

export function ToastContainer() {
  const { toasts, dismissToast } = usePortal()
  if (!toasts.length) return null

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
    >
      {toasts.map((toast) => {
        const cfg = STYLES[toast.type] || STYLES.info
        const Icon = cfg.Icon
        return (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-xl shadow-slate-900/10 ring-1 ring-slate-900/5 transition-all duration-200',
              cfg.wrap,
            )}
          >
            <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-xl', cfg.icon)}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              {toast.title && <p className="text-xs font-bold text-slate-900">{toast.title}</p>}
              <p className="text-xs leading-relaxed text-slate-600">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
