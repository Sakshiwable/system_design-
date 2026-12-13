import { BarChart3, CheckCircle2, Clock, Download, MapPin, ShieldCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { usePortal } from '../context/portalContext'
import { CHANNELS, DISTRICTS, PRIORITIES } from '../data/constants'
import { useDateRange } from '../hooks/useDateRange'
import {
  buildTrend,
  countBy,
  districtPerformance,
  filterByCreated,
  resolutionHours,
  serviceLevel,
} from '../lib/analytics'
import { cn } from '../lib/cn'
import { complaintsToCsv, downloadCsv } from '../lib/csv'
import { ChartTooltip } from '../components/ui/ChartTooltip'
import { DateRangeBar } from '../components/ui/DateRangeBar'
import { EmptyState } from '../components/ui/FeedbackStates'

export function ReportsAnalyticsPage() {
  const { data, navigateToComplaints, pushToast } = usePortal()
  const dateRange = useDateRange('ytd')
  const [districtFilter, setDistrictFilter] = useState('ALL')

  const report = useMemo(() => {
    if (dateRange.range.invalid) {
      return {
        rows: [],
        trend: [],
        districts: [],
        categories: [],
        channels: [],
        priorities: [],
        closureRate: 0,
        avgHours: null,
        sla: null,
      }
    }

    const windowRows = filterByCreated(data.complaints, dateRange.range.from, dateRange.range.to)
    const rows =
      districtFilter === 'ALL'
        ? windowRows
        : windowRows.filter((item) => item.district === districtFilter)

    const done = rows.filter((item) => item.status === 'Resolved' || item.status === 'Closed')
    const closureRate = rows.length ? Math.round((done.length / rows.length) * 100) : 0
    const durations = done.map((item) => resolutionHours(item)).filter((val) => val !== null)
    const avgHours = durations.length
      ? Math.round(durations.reduce((sum, val) => sum + val, 0) / durations.length)
      : null

    return {
      rows,
      trend: buildTrend(rows, dateRange.range.from, dateRange.range.to),
      districts: districtPerformance(windowRows, DISTRICTS),
      categories: countBy(rows, (item) => item.category),
      channels: CHANNELS.map((name) => ({
        name,
        count: rows.filter((item) => item.channel === name).length,
      })),
      priorities: PRIORITIES.map((name) => ({
        name,
        count: rows.filter((item) => item.priority === name).length,
      })),
      closureRate,
      avgHours,
      sla: serviceLevel(rows),
    }
  }, [data.complaints, dateRange.range, districtFilter])

  const exportReport = () => {
    downloadCsv(`181-analytics-${dateRange.from}-to-${dateRange.to}.csv`, complaintsToCsv(report.rows))
    pushToast(`Downloaded report with ${report.rows.length} records.`, 'success', 'Report Exported')
  }

  return (
    <div className="space-y-6">
      <DateRangeBar
        preset={dateRange.preset}
        from={dateRange.from}
        to={dateRange.to}
        selectPreset={dateRange.selectPreset}
        selectFrom={dateRange.selectFrom}
        selectTo={dateRange.selectTo}
        range={dateRange.range}
        rightSlot={
          <div className="flex items-center gap-2">
            <select
              value={districtFilter}
              onChange={(event) => setDistrictFilter(event.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-royal-700"
            >
              <option value="ALL">All Districts</option>
              {DISTRICTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={exportReport}
              disabled={!report.rows.length}
              className="inline-flex items-center gap-1.5 rounded-lg bg-royal-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-royal-800 disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
          </div>
        }
      />

      {/* KPI Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Filtered Volume</span>
            <BarChart3 className="h-4 w-4 text-royal-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{report.rows.length}</p>
          <p className="mt-1 text-[11px] text-slate-500">
            {districtFilter === 'ALL' ? 'Across all 10 districts' : `${districtFilter} district`}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Resolution Rate</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700">{report.closureRate}%</p>
          <p className="mt-1 text-[11px] text-slate-500">Resolved or Closed share</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Avg Resolution Time</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {report.avgHours !== null ? `${report.avgHours}h` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Mean turnaround from filing to closure</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>SLA Compliance</span>
            <ShieldCheck className="h-4 w-4 text-royal-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {report.sla !== null ? `${report.sla}%` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Closed or active within SLA window</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-900">Intake vs Closure Trend</h3>
          <p className="mb-4 text-xs text-slate-500">Periodic registration compared against resolved cases</p>
          {report.trend.length === 0 ? (
            <EmptyState title="No trend data" description="No complaints match the chosen window." />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.trend} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="received" name="Registered" fill="#1b46a0" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="resolved" name="Resolved" fill="#059669" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-900">District Resolution Comparison</h3>
          <p className="mb-4 text-xs text-slate-500">Resolved vs open backlog across Maharashtra districts</p>
          {report.districts.length === 0 ? (
            <EmptyState title="No district data" description="Adjust the date window to compare districts." />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.districts} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="district" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="resolved" name="Resolved" stackId="a" fill="#059669" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="open" name="Open Queue" stackId="a" fill="#d97706" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Category & Channel/Priority Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <h3 className="text-sm font-extrabold text-slate-900">Department Category Volume</h3>
          <p className="mb-4 text-xs text-slate-500">Distribution across civic categories in the selected window</p>
          {report.categories.length === 0 ? (
            <EmptyState title="No category records" description="No complaints recorded in this filter." />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={report.categories}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 28, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    tick={{ fontSize: 11, fill: '#334155' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="count" name="Complaints" fill="#0c2b64" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-extrabold text-slate-900">Intake Channels</h3>
            <div className="mt-3.5 space-y-2.5 text-xs">
              {report.channels.map((ch) => {
                const pct = report.rows.length ? Math.round((ch.count / report.rows.length) * 100) : 0
                return (
                  <div key={ch.name} className="space-y-1">
                    <div className="flex justify-between">
                      <span className="font-semibold text-slate-700">{ch.name}</span>
                      <span className="font-bold text-slate-900">
                        {ch.count} ({pct}%)
                      </span>
                    </div>
                    <div className="overflow-hidden rounded-full bg-slate-100">
                      <svg className="block h-1.5 w-full" preserveAspectRatio="none" viewBox="0 0 100 6">
                        <rect x="0" y="0" width={pct} height="6" rx="3" fill="#1d4ed8" />
                      </svg>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-extrabold text-slate-900">Priority Mix</h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {report.priorities.map((pr) => (
                <button
                  key={pr.name}
                  type="button"
                  onClick={() => navigateToComplaints({ priority: pr.name })}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-left transition hover:border-royal-700/30 hover:bg-blue-50/50 cursor-pointer"
                >
                  <p className="text-[11px] font-semibold text-slate-500">{pr.name}</p>
                  <p className="mt-1 text-xl font-extrabold text-slate-900">{pr.count}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* District Performance Matrix */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <MapPin className="h-4 w-4 text-royal-700" />
              District Performance Matrix
            </h3>
            <p className="text-xs text-slate-500">Click any district row to inspect its complaints in the register</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="bg-slate-50/90 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">District</th>
                <th className="px-4 py-3">Total Cases</th>
                <th className="px-4 py-3">Resolved</th>
                <th className="px-4 py-3">Open Queue</th>
                <th className="px-4 py-3">SLA Compliance</th>
                <th className="px-5 py-3 text-right">Avg Turnaround</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.districts.map((row) => (
                <tr
                  key={row.district}
                  onClick={() => navigateToComplaints({ district: row.district })}
                  className="transition hover:bg-blue-50/40 cursor-pointer"
                >
                  <td className="px-5 py-3.5 font-bold text-royal-900">{row.district}</td>
                  <td className="px-4 py-3.5 font-semibold text-slate-800">{row.total}</td>
                  <td className="px-4 py-3.5 font-semibold text-emerald-700">{row.resolved}</td>
                  <td className="px-4 py-3.5 font-semibold text-amber-700">{row.open}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[11px] font-bold',
                        row.sla >= 80
                          ? 'bg-emerald-50 text-emerald-700'
                          : row.sla >= 60
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700',
                      )}
                    >
                      {row.sla}%
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-slate-700">
                    {row.avg !== null ? `${row.avg} hrs` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
