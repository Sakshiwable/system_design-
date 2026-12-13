import {
  Activity,
  AlertOctagon,
  Clock,
  Pause,
  PhoneIncoming,
  Play,
  Radio,
  ShieldAlert,
  UserCheck,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { usePortal } from '../context/portalContext'
import { CATEGORIES, CHANNELS, OFFICERS, WARDS } from '../data/constants'
import { dueAt, hourlyVolume, isSameDay, isWithinSla } from '../lib/analytics'
import { cn } from '../lib/cn'
import { formatClock, formatDateTime } from '../lib/format'
import { PriorityBadge, SlaBadge, StatusBadge } from '../components/ui/Badges'
import { ChartTooltip } from '../components/ui/ChartTooltip'
import { ConfirmDialog } from '../components/ui/Modal'

const SIMULATED_CALLS = [
  ['Suhas Kulkarni', 'Pune', 'Kothrud', 'Water Supply', 'High', 'Low water pressure in morning supply line'],
  ['Farida Shaikh', 'Mumbai', 'Kurla', 'Electricity', 'Critical', 'Feeder sparking near municipal school gate'],
  ['Prashant Gaikwad', 'Nagpur', 'Sadar', 'Solid Waste', 'Medium', 'Door-to-door garbage van skipped Ward 4'],
  ['Manasi Joshi', 'Thane', 'Ghodbunder', 'Street Lighting', 'High', 'Five consecutive LED poles out on service lane'],
  ['Nikhil Jadhav', 'Nashik', 'Panchavati', 'Drainage', 'Critical', 'Open manhole cover missing near market turn'],
]

export function LiveMonitoringPage() {
  const { data, createComplaint, updateComplaintStatus, setSelectedComplaintId } = usePortal()
  const [clock, setClock] = useState(() => new Date())
  const [liveFeedEnabled, setLiveFeedEnabled] = useState(true)
  const [simIndex, setSimIndex] = useState(0)
  const [escalateTarget, setEscalateTarget] = useState(null)

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const simulateIncoming = useCallback(() => {
    const template = SIMULATED_CALLS[simIndex % SIMULATED_CALLS.length]
    const [citizen, district, ward, category, priority, subject] = template
    const safeWard = WARDS[district]?.[0] || ward
    createComplaint({
      citizen,
      phone: `+91 98${String(10000000 + simIndex * 13579).slice(0, 8)}`,
      district,
      ward: WARDS[district]?.includes(ward) ? ward : safeWard,
      category: CATEGORIES.includes(category) ? category : CATEGORIES[0],
      priority,
      channel: '181 Helpline',
      subject,
      description: `${subject}. Logged live on 181 Helpline duty desk during shift monitoring.`,
    })
    setSimIndex((prev) => prev + 1)
  }, [createComplaint, simIndex])

  useEffect(() => {
    if (!liveFeedEnabled) return undefined
    const interval = window.setInterval(() => {
      simulateIncoming()
    }, 28000)
    return () => window.clearInterval(interval)
  }, [liveFeedEnabled, simulateIncoming])

  const metrics = useMemo(() => {
    const todayCount = data.complaints.filter((item) => isSameDay(item.createdAt, clock)).length
    const open = data.complaints.filter(
      (item) => item.status === 'Pending' || item.status === 'In Progress' || item.status === 'Escalated',
    )
    const breached = open.filter((item) => !isWithinSla(item, clock))
    const escalated = open.filter((item) => item.status === 'Escalated')

    const urgentWatchlist = [...open]
      .sort((a, b) => dueAt(a).getTime() - dueAt(b).getTime())
      .slice(0, 8)

    const channelLoad = CHANNELS.map((channel) => {
      const count = open.filter((item) => item.channel === channel).length
      const pct = open.length ? Math.round((count / open.length) * 100) : 0
      return { channel, count, pct }
    })

    const officerLoad = OFFICERS.map((officer) => {
      const active = open.filter((item) => item.officer === officer).length
      const resolved = data.complaints.filter(
        (item) => item.officer === officer && (item.status === 'Resolved' || item.status === 'Closed'),
      ).length
      return { officer, active, resolved }
    }).sort((a, b) => b.active - a.active)

    const ticker = [...data.complaints]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 12)

    return {
      todayCount,
      openCount: open.length,
      breachedCount: breached.length,
      escalatedCount: escalated.length,
      hourly: hourlyVolume(data.complaints, 12),
      urgentWatchlist,
      channelLoad,
      officerLoad,
      ticker,
    }
  }, [data.complaints, clock])

  return (
    <div className="space-y-6">
      {/* Live Command Strip */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
            <Radio className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                LIVE DUTY DESK
              </span>
              <span className="font-mono text-xs font-bold text-slate-700">{formatClock(clock)} IST</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Real-time mock queue monitoring, SLA breach watchlist, and officer workload distribution.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setLiveFeedEnabled((prev) => !prev)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer',
              liveFeedEnabled
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100',
            )}
          >
            {liveFeedEnabled ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            Auto-Pulse: {liveFeedEnabled ? 'Active' : 'Paused'}
          </button>

          <button
            type="button"
            onClick={simulateIncoming}
            className="inline-flex items-center gap-1.5 rounded-xl bg-royal-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-royal-800 cursor-pointer"
          >
            <PhoneIncoming className="h-3.5 w-3.5" />
            Simulate Incoming Call
          </button>
        </div>
      </div>

      {/* Live Snapshot KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Registered Today</span>
            <Activity className="h-4 w-4 text-royal-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{metrics.todayCount}</p>
          <p className="mt-1 text-[11px] text-slate-500">Complaints logged since midnight</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Active Open Queue</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{metrics.openCount}</p>
          <p className="mt-1 text-[11px] text-slate-500">Pending, In Progress &amp; Escalated</p>
        </div>

        <div className="rounded-2xl border border-rose-200/70 bg-rose-50/40 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-700">SLA Breached Open</span>
            <ShieldAlert className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-rose-700">{metrics.breachedCount}</p>
          <p className="mt-1 text-[11px] text-rose-600/80">Immediate field intervention required</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Active Escalations</span>
            <AlertOctagon className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{metrics.escalatedCount}</p>
          <p className="mt-1 text-[11px] text-slate-500">Assigned to senior grievance officers</p>
        </div>
      </div>

      {/* Hourly Intake & Channel / Officer Load */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">12-Hour Call &amp; Portal Intake</h3>
              <p className="text-xs text-slate-500">Hourly registration volume across all channels</p>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
              Last 12 hours
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.hourly} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" name="Complaints" fill="#1b46a0" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Channel & Officer Workload */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-extrabold text-slate-900">Open Queue by Channel</h3>
            <div className="mt-3.5 space-y-3">
              {metrics.channelLoad.map((ch) => (
                <div key={ch.channel} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">{ch.channel}</span>
                    <span className="font-bold text-slate-900">
                      {ch.count} <span className="font-normal text-slate-400">({ch.pct}%)</span>
                    </span>
                  </div>
                  <div className="overflow-hidden rounded-full bg-slate-100">
                    <svg className="block h-1.5 w-full" preserveAspectRatio="none" viewBox="0 0 100 6">
                      <rect x="0" y="0" width={ch.pct} height="6" rx="3" fill="#0c2b64" />
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">Officer Desk Load</h3>
              <UserCheck className="h-4 w-4 text-royal-700" />
            </div>
            <div className="space-y-2">
              {metrics.officerLoad.map((row) => (
                <div
                  key={row.officer}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-slate-800">{row.officer}</span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                      {row.active} open
                    </span>
                    <span className="text-[11px] text-slate-400">{row.resolved} done</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SLA Watchlist + Live Activity Stream */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-2">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-extrabold text-slate-900">SLA Urgency Watchlist</h3>
            <p className="text-xs text-slate-500">
              Open cases ordered by nearest or breached service-level deadline
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {metrics.urgentWatchlist.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 px-5 py-3.5 transition hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-royal-900">{item.id}</span>
                    <PriorityBadge priority={item.priority} size="xs" />
                    <StatusBadge status={item.status} size="xs" />
                    <SlaBadge complaint={item} />
                  </div>
                  <p className="truncate text-xs font-bold text-slate-900">{item.subject}</p>
                  <p className="text-[11px] text-slate-500">
                    {item.citizen} · {item.district} ({item.ward}) · Officer: {item.officer}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {item.status !== 'Escalated' && (
                    <button
                      type="button"
                      onClick={() => setEscalateTarget(item)}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 transition hover:bg-rose-600 hover:text-white cursor-pointer"
                    >
                      Escalate
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedComplaintId(item.id)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-royal-800 transition hover:bg-royal-900 hover:text-white cursor-pointer"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-extrabold text-slate-900">Live Desk Ticker</h3>
            <p className="text-xs text-slate-500">Most recent updates across the portal</p>
          </div>
          <div className="max-h-[460px] divide-y divide-slate-100 overflow-y-auto">
            {metrics.ticker.map((item) => {
              const latestEvent = item.history[item.history.length - 1]
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedComplaintId(item.id)}
                  className="block w-full px-5 py-3 text-left transition hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-royal-800">{item.id}</span>
                    <StatusBadge status={item.status} size="xs" />
                  </div>
                  <p className="mt-1 truncate text-xs font-semibold text-slate-900">{item.subject}</p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">
                    {latestEvent?.detail || `${item.district} · ${item.category}`}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(item.updatedAt)}</p>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(escalateTarget)}
        onClose={() => setEscalateTarget(null)}
        onConfirm={() => {
          if (escalateTarget) {
            updateComplaintStatus(escalateTarget.id, {
              status: 'Escalated',
              remark: 'Escalated from Live Monitoring SLA Watchlist.',
            })
          }
        }}
        title={`Escalate case ${escalateTarget?.id}?`}
        description="This marks the complaint as Escalated and notifies senior redressal officers for urgent action."
        confirmLabel="Escalate Case"
        tone="danger"
      />
    </div>
  )
}
