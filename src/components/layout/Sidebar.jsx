import { ChevronLeft, ChevronRight, LogOut, PhoneCall, ShieldCheck, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { usePortal } from '../../context/portalContext'
import { averageRating } from '../../lib/analytics'
import { cn } from '../../lib/cn'
import { masthead } from '../../lib/copy'
import { initials } from '../../lib/format'
import { NAV } from '../../lib/navigation'
import { ConfirmDialog } from '../ui/Modal'

export function Sidebar({ mobileOpen, onCloseMobile, collapsed, onToggleCollapse }) {
  const { data, setActivePage, logout } = usePortal()
  const [confirmLogout, setConfirmLogout] = useState(false)

  const activePage = data.lastPage || 'dashboard'
  const copy = masthead(data.profile?.language)

  const openCount = useMemo(
    () =>
      data.complaints.filter(
        (item) => item.status === 'Pending' || item.status === 'In Progress' || item.status === 'Escalated',
      ).length,
    [data.complaints],
  )

  const ratingSummary = useMemo(() => averageRating(data.complaints), [data.complaints])

  const renderNav = (isCollapsed) => (
    <div className="flex h-full flex-col bg-gradient-to-b from-royal-950 via-royal-900 to-royal-800 text-white">
      {/* Brand Masthead */}
      <div className={cn('flex items-center border-b border-white/10 px-4 py-4', isCollapsed ? 'justify-center' : 'justify-between')}>
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/12 text-white shadow-inner ring-1 ring-white/20">
            <ShieldCheck className="h-5 w-5 text-amber-300" />
            <span className="absolute -right-1 -bottom-1 rounded-md bg-amber-400 px-1 py-0.2 text-[9px] font-extrabold text-royal-950 shadow-xs">
              181
            </span>
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <p className="truncate text-[10px] font-semibold tracking-wider text-blue-200 uppercase">
                {copy.gov}
              </p>
              <p className="truncate text-sm font-extrabold tracking-tight text-white">
                181 Redressal Desk
              </p>
            </div>
          )}
        </div>

        {/* Mobile close or Desktop collapse */}
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="rounded-lg p-1.5 text-blue-200 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {!isCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="hidden rounded-lg p-1.5 text-blue-200/80 transition hover:bg-white/10 hover:text-white lg:inline-flex cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {isCollapsed && (
        <div className="hidden justify-center border-b border-white/10 py-2 lg:flex">
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="rounded-lg p-1.5 text-blue-200/80 transition hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Helpline status pill */}
      {!isCollapsed && (
        <div className="mx-3 mt-4 rounded-xl bg-white/8 px-3 py-2.5 ring-1 ring-white/12">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-blue-100">
              <PhoneCall className="h-3.5 w-3.5 text-emerald-300" />
              Helpline Active
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-400/25">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              24×7
            </span>
          </div>
          <p className="mt-1 truncate text-[11px] text-blue-200/80">{copy.portal}</p>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {NAV.map((section) => (
          <div key={section.group}>
            {!isCollapsed && (
              <p className="mb-2 px-3 text-[10px] font-bold tracking-widest text-blue-200/60 uppercase">
                {section.group}
              </p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon
                const active = activePage === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={isCollapsed ? item.label : undefined}
                    onClick={() => {
                      setActivePage(item.id)
                      onCloseMobile()
                    }}
                    className={cn(
                      'group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-all duration-150 cursor-pointer',
                      isCollapsed && 'justify-center px-2',
                      active
                        ? 'bg-white text-royal-950 shadow-md shadow-royal-950/30'
                        : 'text-blue-100/85 hover:bg-white/10 hover:text-white',
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-105',
                        active ? 'text-royal-700' : 'text-blue-200/90 group-hover:text-white',
                      )}
                    />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.id === 'complaints' && (
                          <span
                            className={cn(
                              'rounded-full px-2 py-0.5 text-[10px] font-bold',
                              active
                                ? 'bg-royal-900/10 text-royal-900'
                                : 'bg-white/12 text-blue-100',
                            )}
                          >
                            {openCount}
                          </span>
                        )}
                        {item.id === 'live' && (
                          <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        )}
                        {item.id === 'feedback' && ratingSummary.average && (
                          <span
                            className={cn(
                              'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                              active
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-amber-400/20 text-amber-200',
                            )}
                          >
                            {ratingSummary.average.toFixed(1)}★
                          </span>
                        )}
                      </>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Officer Profile & Sign Out */}
      <div className="border-t border-white/10 p-3">
        <div
          className={cn(
            'flex items-center gap-2.5 rounded-xl bg-white/8 p-2.5 ring-1 ring-white/10',
            isCollapsed && 'justify-center p-2',
          )}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-xs font-extrabold text-royal-950 shadow-xs">
            {initials(data.profile?.name)}
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">{data.profile?.name}</p>
              <p className="truncate text-[10px] text-blue-200/80">{data.profile?.designation}</p>
            </div>
          )}
          {!isCollapsed && (
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-1.5 text-blue-200 transition hover:bg-white/15 hover:text-white cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
        {isCollapsed && (
          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            title="Sign out"
            aria-label="Sign out"
            className="mt-2 flex w-full items-center justify-center rounded-xl p-2 text-blue-200 transition hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        )}
      </div>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={logout}
        title="Sign out of 181 Redressal Desk?"
        description="Your saved complaints, notes, and settings remain stored locally in this browser."
        confirmLabel="Sign Out"
        tone="warning"
      />
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 transition-all duration-200 lg:block',
          collapsed ? 'w-20' : 'w-68',
        )}
      >
        <div className="sticky top-0 h-screen">{renderNav(collapsed)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-royal-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {renderNav(false)}
          </aside>
        </div>
      )}
    </>
  )
}
