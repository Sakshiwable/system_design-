import {
  ClipboardList,
  LogOut,
  Menu,
  MessageSquareHeart,
  PhoneCall,
  Search,
  ShieldCheck,
  UserCircle2,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { usePortal } from '../../context/portalContext'
import { cn } from '../../lib/cn'
import { masthead } from '../../lib/copy'
import { ConfirmDialog } from '../ui/Modal'

const CITIZEN_NAV = [
  { id: 'register', label: 'Register Complaint', icon: ClipboardList },
  { id: 'track', label: 'Track Complaint', icon: Search },
  { id: 'feedback', label: 'Give Feedback', icon: MessageSquareHeart },
]

function CitizenSidebar({ activePage, setActivePage, mobileOpen, onCloseMobile }) {
  const { citizenSession, citizenLogout } = usePortal()
  const [confirmLogout, setConfirmLogout] = useState(false)
  const copy = masthead()

  const navContent = (
    <div className="flex h-full flex-col bg-gradient-to-b from-royal-950 via-royal-900 to-royal-800 text-white">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/12 text-white shadow-inner ring-1 ring-white/20">
            <ShieldCheck className="h-5 w-5 text-amber-300" />
            <span className="absolute -right-1 -bottom-1 rounded-md bg-amber-400 px-1 py-0.2 text-[9px] font-extrabold text-royal-950 shadow-xs">
              181
            </span>
          </div>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-semibold tracking-wider text-blue-200 uppercase">{copy.gov}</p>
            <p className="truncate text-sm font-extrabold tracking-tight text-white">Citizen Portal</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-blue-200 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Helpline pill */}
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

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="mb-2 px-3 text-[10px] font-bold tracking-widest text-blue-200/60 uppercase">My Services</p>
        {CITIZEN_NAV.map((item) => {
          const Icon = item.icon
          const active = activePage === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => { setActivePage(item.id); onCloseMobile() }}
              className={cn(
                'group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-all duration-150 cursor-pointer',
                active
                  ? 'bg-white text-royal-950 shadow-md shadow-royal-950/30'
                  : 'text-blue-100/85 hover:bg-white/10 hover:text-white',
              )}
            >
              <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-royal-700' : 'text-blue-200/90 group-hover:text-white')} />
              <span className="flex-1 truncate">{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Profile & Sign Out */}
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/8 p-2.5 ring-1 ring-white/10">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-300 to-emerald-500 text-xs font-extrabold text-royal-950 shadow-xs">
            <UserCircle2 className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-white">{citizenSession?.name}</p>
            <p className="truncate text-[10px] text-blue-200/80">Citizen</p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            title="Sign out"
            className="rounded-lg p-1.5 text-blue-200 transition hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={citizenLogout}
        title="Sign out of Citizen Portal?"
        description="You will be returned to the login screen."
        confirmLabel="Sign Out"
        tone="warning"
      />
    </div>
  )

  return (
    <>
      <aside className="hidden shrink-0 w-68 transition-all duration-200 lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-royal-950/60 backdrop-blur-xs" onClick={onCloseMobile} aria-hidden="true" />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">{navContent}</aside>
        </div>
      )}
    </>
  )
}

export function CitizenShell({ children, activePage, setActivePage }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-canvas font-sans text-slate-900 antialiased">
      <CitizenSidebar
        activePage={activePage}
        setActivePage={setActivePage}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-2xs transition hover:bg-slate-50 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                {CITIZEN_NAV.find((n) => n.id === activePage)?.label || 'Citizen Portal'}
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">181 Citizen Grievance &amp; Feedback Portal</p>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
