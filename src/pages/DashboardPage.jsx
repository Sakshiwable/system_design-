import {
  AlertTriangle,
  ArrowRight,
  BarChart2,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FolderKanban,
  MessageSquareHeart,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { usePortal } from '../context/portalContext'
import { CATEGORY_ICONS } from '../data/constants'
import { useCountUp } from '../hooks/useCountUp'
import { useDateRange } from '../hooks/useDateRange'
import {
  buildTrend,
  cohortStats,
  countBy,
  deskInsight,
  isWithinSla,
  percentDelta,
  statusSlices,
} from '../lib/analytics'
import { cn } from '../lib/cn'
import { shiftRange } from '../lib/dates'
import { firstName, formatDateTime, formatNumber, greeting } from '../lib/format'
import { DeltaBadge, PriorityBadge, SlaBadge, StarRating, StatusBadge } from '../components/ui/Badges'
import { ChartTooltip } from '../components/ui/ChartTooltip'
import { DateRangeBar } from '../components/ui/DateRangeBar'
import { EmptyState } from '../components/ui/FeedbackStates'

function AnimatedMetric({ value }) {
  const animated = useCountUp(value)
  return <>{formatNumber(animated)}</>
}

const EMPTY_COHORT = {
  rows: [],
  total: 0,
  resolved: 0,
  pending: 0,
  progress: 0,
  escalated: 0,
  closed: 0,
  sla: null,
  rating: {
    average: null,
    count: 0,
    histogram: [5, 4, 3, 2, 1].map((star) => ({ star, count: 0 })),
  },
}

export function DashboardPage() {
  const { data, setActivePage, navigateToComplaints, setSelectedComplaintId } = usePortal()
  const dateRange = useDateRange('ytd')
  const [chartType, setChartType] = useState('area')

  const { cohort, prevCohort, trend, slices, categories, recent, slaCounts } = useMemo(() => {
    if (dateRange.range.invalid) {
      return {
        cohort: EMPTY_COHORT,
        prevCohort: EMPTY_COHORT,
        trend: [],
        slices: [],
        categories: [],
        recent: [],
        slaCounts: { met: 0, missed: 0 },
      }
    }

    const { from, to } = dateRange.range
    const current = cohortStats(data.complaints, from, to)
    const prevWin = shiftRange(from, to)
    const previous = cohortStats(data.complaints, prevWin.from, prevWin.to)

    const met = current.rows.filter((item) => isWithinSla(item)).length
    const missed = current.rows.length - met

    return {
      cohort: current,
      prevCohort: previous,
      trend: buildTrend(data.complaints, from, to),
      slices: statusSlices(current.rows),
      categories: countBy(current.rows, (item) => item.category),
      recent: [...current.rows]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 7),
      slaCounts: { met, missed },
    }
  }, [data.complaints, dateRange.range])

  const closedTotal = cohort.resolved + cohort.closed
  const prevClosedTotal = prevCohort.resolved + prevCohort.closed
  const openTotal = cohort.pending + cohort.progress + cohort.escalated
  const prevOpenTotal = prevCohort.pending + prevCohort.progress + prevCohort.escalated
  const closureRate = cohort.total ? Math.round((closedTotal / cohort.total) * 100) : 0

  const slaScore = cohort.sla ?? 0
  const gaugeRadius = 46
  const gaugeCircumference = 2 * Math.PI * gaugeRadius
  const gaugeOffset = gaugeCircumference - (slaScore / 100) * gaugeCircumference

  return (
    <div className="space-y-6">
      {/* Executive Welcome & Insight Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-royal-950 via-royal-900 to-royal-800 p-6 text-white shadow-lg shadow-royal-950/15 sm:p-7">
        <div className="pointer-events-none absolute -top-20 right-10 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-blue-100 ring-1 ring-white/15">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
              State Grievance Command Desk · {data.profile?.office}
            </div>
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {greeting()}, {firstName(data.profile?.name)}
            </h2>
            <p className="text-xs leading-relaxed text-blue-100/90 sm:text-sm">
              {deskInsight(cohort.rows)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigateToComplaints(null)}
              className="inline-flex items-center gap-2 rounded-xl bg-white/12 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20 cursor-pointer"
            >
              Open Full Register
            </button>
          </div>
        </div>
      </div>

      {/* Shared Date Filter Bar */}
      <DateRangeBar
        preset={dateRange.preset}
        from={dateRange.from}
        to={dateRange.to}
        selectPreset={dateRange.selectPreset}
        selectFrom={dateRange.selectFrom}
        selectTo={dateRange.selectTo}
        range={dateRange.range}
      />

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1 */}
        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Total Complaints</p>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                <AnimatedMetric value={cohort.total} />
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-royal-900/8 text-royal-800">
              <ClipboardList className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <DeltaBadge delta={percentDelta(cohort.total, prevCohort.total)} />
            <span className="text-[11px] font-medium text-slate-400">Registered</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Resolved &amp; Closed</p>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-emerald-700">
                <AnimatedMetric value={closedTotal} />
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <DeltaBadge delta={percentDelta(closedTotal, prevClosedTotal)} />
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
              {closureRate}% closure
            </span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Active Open Queue</p>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                <AnimatedMetric value={openTotal} />
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Clock3 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <DeltaBadge delta={percentDelta(openTotal, prevOpenTotal)} />
            <button
              type="button"
              onClick={() => navigateToComplaints({ status: 'Escalated' })}
              className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <AlertTriangle className="h-3 w-3" />
              {cohort.escalated} escalated
            </button>
          </div>
        </div>

        {/* Card 4 */}
        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Citizen Satisfaction</p>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                  {cohort.rating.average ? cohort.rating.average.toFixed(1) : '—'}
                </span>
                <span className="text-xs font-semibold text-slate-400">/ 5.0</span>
              </div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
              <MessageSquareHeart className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <StarRating rating={cohort.rating.average || 0} />
            <button
              type="button"
              onClick={() => setActivePage('feedback')}
              className="text-[11px] font-semibold text-royal-700 hover:underline cursor-pointer"
            >
              {cohort.rating.count} reviews
            </button>
          </div>
        </div>
      </div>

      {/* Analytics Row 1: Trend Chart + SLA Gauge */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Complaint Trend Chart */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <TrendingUp className="h-4 w-4 text-royal-700" />
                Complaint Analytics · Intake vs Resolution
              </h3>
              <p className="text-xs text-slate-500">
                Comparing daily/periodic citizen registrations against field closures
              </p>
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setChartType('area')}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer',
                  chartType === 'area' ? 'bg-white text-royal-900 shadow-2xs' : 'text-slate-600',
                )}
              >
                Area
              </button>
              <button
                type="button"
                onClick={() => setChartType('bar')}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer',
                  chartType === 'bar' ? 'bg-white text-royal-900 shadow-2xs' : 'text-slate-600',
                )}
              >
                Bar
              </button>
            </div>
          </div>

          {trend.length === 0 ? (
            <EmptyState
              title="No trend data in this window"
              description="Adjust the date range above to inspect complaint registration and closure velocity."
            />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'area' ? (
                  <AreaChart data={trend} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="dashReceived" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1b46a0" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#1b46a0" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="dashResolved" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="received"
                      name="Registered"
                      stroke="#1b46a0"
                      strokeWidth={2.5}
                      fill="url(#dashReceived)"
                    />
                    <Area
                      type="monotone"
                      dataKey="resolved"
                      name="Resolved"
                      stroke="#059669"
                      strokeWidth={2.5}
                      fill="url(#dashResolved)"
                    />
                  </AreaChart>
                ) : (
                  <BarChart data={trend} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="received" name="Registered" fill="#1b46a0" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="resolved" name="Resolved" fill="#059669" radius={[6, 6, 0, 0]} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          )}

          <div className="mt-3 flex items-center justify-end gap-5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-royal-700" />
              Registered Complaints
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              Resolved Cases
            </span>
          </div>
        </div>

        {/* Service-Level Indicator Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Service-Level Indicator</h3>
            <p className="text-xs text-slate-500">SLA compliance across priority windows</p>
          </div>

          <div className="my-5 flex items-center justify-center">
            <div className="relative flex h-36 w-36 items-center justify-center">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 112 112">
                <circle
                  cx="56"
                  cy="56"
                  r={gaugeRadius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="10"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={gaugeRadius}
                  fill="none"
                  stroke={slaScore >= 80 ? '#059669' : slaScore >= 60 ? '#d97706' : '#e11d48'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={gaugeCircumference}
                  strokeDashoffset={gaugeOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                  {cohort.sla !== null ? `${cohort.sla}%` : '—'}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">Within SLA</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 rounded-xl bg-slate-50 p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Inside Service Window</span>
              <span className="font-bold text-emerald-700">{slaCounts.met} cases</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Window Missed / Breached</span>
              <button
                type="button"
                onClick={() => navigateToComplaints({ sla: 'breached' })}
                className="font-bold text-rose-600 hover:underline cursor-pointer"
              >
                {slaCounts.missed} cases
              </button>
            </div>
            <div className="border-t border-slate-200 pt-2 text-[11px] text-slate-500">
              Targets: Critical {data.profile.sla.Critical}h · High {data.profile.sla.High}h · Med{' '}
              {data.profile.sla.Medium}h
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Row 2: Status Distribution, Feedback Rating Breakdown, Category Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Status Donut */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Status Distribution</h3>
              <p className="text-xs text-slate-500">Click any status to filter register</p>
            </div>
            <BarChart2 className="h-4 w-4 text-slate-400" />
          </div>

          {cohort.total === 0 ? (
            <EmptyState title="No status data" description="No complaints registered in this period." />
          ) : (
            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="relative h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={slices.filter((item) => item.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={68}
                      paddingAngle={3}
                    >
                      {slices
                        .filter((item) => item.value > 0)
                        .map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={entry.fill}
                            className="cursor-pointer outline-none"
                            onClick={() => navigateToComplaints({ status: entry.name })}
                          />
                        ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-extrabold text-slate-900">{cohort.total}</span>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">Cases</span>
                </div>
              </div>

              <div className="space-y-1.5">
                {slices.map((slice) => (
                  <button
                    key={slice.name}
                    type="button"
                    onClick={() => navigateToComplaints({ status: slice.name })}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs transition hover:bg-slate-50 cursor-pointer"
                  >
                    <StatusBadge status={slice.name} size="xs" />
                    <span className="font-bold text-slate-800">{slice.value}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Feedback Rating Breakdown */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Feedback Rating Breakdown</h3>
              <p className="text-xs text-slate-500">Citizen ratings on closed cases</p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('feedback')}
              className="text-xs font-semibold text-royal-700 hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>

          <div className="mb-4 flex items-center gap-4 rounded-xl bg-amber-50/70 p-3.5 ring-1 ring-amber-200/70">
            <div className="text-center">
              <p className="text-2xl font-extrabold text-slate-900">
                {cohort.rating.average ? cohort.rating.average.toFixed(1) : '—'}
              </p>
              <p className="text-[10px] font-semibold text-amber-800">Avg CSAT</p>
            </div>
            <div className="h-9 w-px bg-amber-200" />
            <div>
              <StarRating rating={cohort.rating.average || 0} size="lg" />
              <p className="mt-1 text-xs text-slate-600">
                Based on <span className="font-bold text-slate-900">{cohort.rating.count}</span> citizen reviews
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {cohort.rating.histogram.map((row) => {
              const pct = cohort.rating.count ? Math.round((row.count / cohort.rating.count) * 100) : 0
              return (
                <div key={row.star} className="flex items-center gap-3 text-xs">
                  <span className="w-8 font-semibold text-slate-700">{row.star} ★</span>
                  <div className="flex-1 overflow-hidden rounded-full bg-slate-100">
                    <svg className="block h-2 w-full" preserveAspectRatio="none" viewBox="0 0 100 8">
                      <rect x="0" y="0" width={pct} height="8" rx="4" fill="#f59e0b" />
                    </svg>
                  </div>
                  <span className="w-10 text-right font-semibold text-slate-600">{row.count}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Category Breakdown</h3>
              <p className="text-xs text-slate-500">Top civic grievance departments</p>
            </div>
            <FolderKanban className="h-4 w-4 text-slate-400" />
          </div>

          {categories.length === 0 ? (
            <EmptyState title="No categories" description="No complaints logged in this range." />
          ) : (
            <div className="space-y-2.5">
              {categories.slice(0, 6).map((cat) => {
                const Icon = CATEGORY_ICONS[cat.name] || FolderKanban
                const pct = cohort.total ? Math.round((cat.count / cohort.total) * 100) : 0
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => navigateToComplaints({ category: cat.name })}
                    className="group block w-full rounded-xl p-1.5 text-left transition hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 font-semibold text-slate-800 group-hover:text-royal-800">
                        <Icon className="h-3.5 w-3.5 text-royal-700" />
                        {cat.name}
                      </span>
                      <span className="font-bold text-slate-700">
                        {cat.count} <span className="font-normal text-slate-400">({pct}%)</span>
                      </span>
                    </div>
                    <div className="overflow-hidden rounded-full bg-slate-100">
                      <svg className="block h-1.5 w-full" preserveAspectRatio="none" viewBox="0 0 100 6">
                        <rect x="0" y="0" width={pct} height="6" rx="3" fill="#1b46a0" />
                      </svg>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Complaints Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Recent Complaints</h3>
            <p className="text-xs text-slate-500">Latest citizen grievances filed within the selected window</p>
          </div>
          <button
            type="button"
            onClick={() => navigateToComplaints(null)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
          >
            Manage all complaints
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {recent.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No recent complaints in this window"
              description="Try widening your date filter to see more complaints."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="bg-slate-50/80 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Case ID</th>
                  <th className="px-4 py-3">Citizen &amp; Subject</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">District / Ward</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">SLA Window</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((item) => {
                  const CatIcon = CATEGORY_ICONS[item.category] || FolderKanban
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedComplaintId(item.id)}
                      className="transition hover:bg-blue-50/40 cursor-pointer"
                    >
                      <td className="px-5 py-3.5 font-mono font-bold text-royal-900">{item.id}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">{item.citizen}</p>
                        <p className="max-w-xs truncate text-[11px] text-slate-500">{item.subject}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                          <CatIcon className="h-3.5 w-3.5 text-royal-700" />
                          {item.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-800">{item.district}</p>
                        <p className="text-[11px] text-slate-500">{item.ward}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <PriorityBadge priority={item.priority} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        <SlaBadge complaint={item} />
                        <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(item.createdAt)}</p>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation()
                            setSelectedComplaintId(item.id)
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-royal-800 transition hover:bg-royal-900 hover:text-white cursor-pointer"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
