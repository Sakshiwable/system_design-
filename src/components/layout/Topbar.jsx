import { Bell, CheckCheck, Menu, Search, Settings } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { usePortal } from '../../context/portalContext'
import { cn } from '../../lib/cn'
import { formatDateTime, initials } from '../../lib/format'
import { PAGE_META } from '../../lib/navigation'

export function Topbar({ onOpenMobileNav }) {
  const {
    data,
    setActivePage,
    navigateToComplaints,
    setSelectedComplaintId,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePortal()

  const [quickQuery, setQuickQuery] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)
  const notifRef = useRef(null)

  const page = data.lastPage || 'dashboard'
  const meta = PAGE_META[page] || PAGE_META.dashboard
  const unreadCount = data.notifications.filter((item) => !item.read).length

  useEffect(() => {
    const onOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])

  const handleQuickSearch = (event) => {
    event.preventDefault()
    navigateToComplaints({ search: quickQuery.trim() })
    setQuickQuery('')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Hamburger + Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-2xs transition hover:bg-slate-50 lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 sm:block">{meta.description}</p>
          </div>
        </div>

        {/* Right: Quick Search, New Complaint, Notifications, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <form onSubmit={handleQuickSearch} className="relative hidden md:block">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={quickQuery}
              onChange={(event) => setQuickQuery(event.target.value)}
              placeholder="Jump to case ID, citizen, ward..."
              className="w-56 rounded-xl border border-slate-200 bg-slate-50/80 py-2 pr-3 pl-8 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition focus:w-68 focus:border-royal-700 focus:bg-white focus:ring-2 focus:ring-royal-700/15"
            />
          </form>

          {/* Notifications Popover */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Desk notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl ring-1 ring-slate-900/5 sm:w-96">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Desk Notifications</p>
                    <p className="text-[11px] text-slate-500">
                      {unreadCount} unread {unreadCount === 1 ? 'alert' : 'alerts'}
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-royal-700 hover:bg-royal-900/5 cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                  {data.notifications.length === 0 ? (
                    <p className="px-4 py-8 text-center text-xs text-slate-500">No alerts on the desk.</p>
                  ) : (
                    data.notifications.slice(0, 12).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(item.id)
                          if (item.complaintId) setSelectedComplaintId(item.complaintId)
                          setNotifOpen(false)
                        }}
                        className={cn(
                          'flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 cursor-pointer',
                          !item.read && 'bg-blue-50/50',
                        )}
                      >
                        <span
                          className={cn(
                            'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                            item.read ? 'bg-slate-300' : 'bg-royal-700',
                          )}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-bold text-slate-900">{item.title}</p>
                            {item.complaintId && (
                              <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                {item.complaintId}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-600">{item.body}</p>
                          <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(item.at)}</p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile shortcut */}
          <button
            type="button"
            onClick={() => setActivePage('settings')}
            title="Officer profile & settings"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1 pr-2.5 pl-1 text-left transition hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-royal-900 text-[11px] font-bold text-white">
              {initials(data.profile?.name)}
            </div>
            <div className="hidden text-left xl:block">
              <p className="text-[11px] font-bold leading-tight text-slate-800">{data.profile?.name}</p>
              <p className="text-[10px] leading-tight text-slate-500">{data.profile?.office}</p>
            </div>
            <Settings className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
          </button>
        </div>
      </div>
    </header>
  )
}
