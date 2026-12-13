import { CheckCircle2, MessageSquareHeart, Search, Send, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { usePortal } from '../context/portalContext'
import { DISTRICTS } from '../data/constants'
import { useDateRange } from '../hooks/useDateRange'
import { averageRating, filterByCreated, ratingSeries } from '../lib/analytics'
import { cn } from '../lib/cn'
import { formatDateTime } from '../lib/format'
import { StarRating } from '../components/ui/Badges'
import { ChartTooltip } from '../components/ui/ChartTooltip'
import { DateRangeBar } from '../components/ui/DateRangeBar'
import { EmptyState } from '../components/ui/FeedbackStates'

export function FeedbackPage() {
  const { data, submitFeedbackReply, setSelectedComplaintId } = usePortal()
  const dateRange = useDateRange('ytd')

  const [starFilter, setStarFilter] = useState('ALL')
  const [districtFilter, setDistrictFilter] = useState('ALL')
  const [replyFilter, setReplyFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [draftReplies, setDraftReplies] = useState({})

  const { allRated, summary, trend, filtered } = useMemo(() => {
    const inWin = dateRange.range.invalid
      ? []
      : filterByCreated(data.complaints, dateRange.range.from, dateRange.range.to)

    const rated = inWin
      .filter((item) => item.feedback?.rating)
      .sort((a, b) => new Date(b.feedback.at) - new Date(a.feedback.at))

    const q = search.trim().toLowerCase()
    const visible = rated.filter((item) => {
      if (starFilter !== 'ALL' && item.feedback.rating !== Number(starFilter)) return false
      if (districtFilter !== 'ALL' && item.district !== districtFilter) return false
      if (replyFilter === 'replied' && !item.feedback.reply) return false
      if (replyFilter === 'pending' && item.feedback.reply) return false
      if (q) {
        const hay = `${item.id} ${item.citizen} ${item.category} ${item.district} ${item.feedback.comment}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return {
      allRated: rated,
      summary: averageRating(inWin),
      trend: dateRange.range.invalid
        ? []
        : ratingSeries(data.complaints, dateRange.range.from, dateRange.range.to).filter((p) => p.rating !== null),
      filtered: visible,
    }
  }, [data.complaints, dateRange.range, starFilter, districtFilter, replyFilter, search])

  const repliedCount = allRated.filter((item) => Boolean(item.feedback?.reply)).length
  const replyRate = allRated.length ? Math.round((repliedCount / allRated.length) * 100) : 0

  const handleSendReply = (event, complaintId) => {
    event.preventDefault()
    const text = draftReplies[complaintId] || ''
    if (!text.trim()) return
    submitFeedbackReply(complaintId, text)
    setDraftReplies((prev) => ({ ...prev, [complaintId]: '' }))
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
      />

      {/* Feedback Overview Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Rating Summary & Histogram */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Citizen CSAT Score</h3>
              <p className="text-xs text-slate-500">Post-closure feedback ratings</p>
            </div>
            <MessageSquareHeart className="h-5 w-5 text-amber-500" />
          </div>

          <div className="my-4 flex items-center gap-4 rounded-2xl bg-amber-50/70 p-4 ring-1 ring-amber-200/70">
            <div>
              <p className="text-4xl font-extrabold tracking-tight text-slate-900">
                {summary.average ? summary.average.toFixed(2) : '—'}
              </p>
              <p className="text-[11px] font-semibold text-amber-800">out of 5.0</p>
            </div>
            <div className="h-10 w-px bg-amber-200" />
            <div className="space-y-1">
              <StarRating rating={summary.average || 0} size="lg" />
              <p className="text-xs text-slate-600">
                <strong>{summary.count}</strong> reviews · <strong>{replyRate}%</strong> replied
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {summary.histogram.map((row) => {
              const pct = summary.count ? Math.round((row.count / summary.count) * 100) : 0
              return (
                <button
                  key={row.star}
                  type="button"
                  onClick={() => setStarFilter(starFilter === String(row.star) ? 'ALL' : String(row.star))}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-2 py-1 text-xs transition cursor-pointer',
                    starFilter === String(row.star) ? 'bg-amber-50 ring-1 ring-amber-200' : 'hover:bg-slate-50',
                  )}
                >
                  <span className="inline-flex w-9 items-center gap-1 font-bold text-slate-700">
                    {row.star}
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  </span>
                  <div className="flex-1 overflow-hidden rounded-full bg-slate-100">
                    <svg className="block h-2 w-full" preserveAspectRatio="none" viewBox="0 0 100 8">
                      <rect x="0" y="0" width={pct} height="8" rx="4" fill="#f59e0b" />
                    </svg>
                  </div>
                  <span className="w-8 text-right font-bold text-slate-700">{row.count}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Rating Trend Chart */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Rating Trajectory</h3>
              <p className="text-xs text-slate-500">Average citizen star rating across the selected period</p>
            </div>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              {repliedCount} official replies sent
            </span>
          </div>

          {trend.length === 0 ? (
            <EmptyState title="No rating trend available" description="No citizen ratings in the selected window." />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip valueSuffix=" ★" />} />
                  <Line
                    type="monotone"
                    dataKey="rating"
                    name="Avg Rating"
                    stroke="#f59e0b"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#f59e0b', strokeWidth: 2, stroke: '#ffffff' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Filter Bar for Reviews */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search reviews by citizen, comment keyword, category, or Case ID..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-4 pl-10 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={starFilter}
            onChange={(event) => setStarFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-royal-700"
          >
            <option value="ALL">All Star Ratings</option>
            {[5, 4, 3, 2, 1].map((s) => (
              <option key={s} value={s}>
                {s} Stars
              </option>
            ))}
          </select>

          <select
            value={districtFilter}
            onChange={(event) => setDistrictFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-royal-700"
          >
            <option value="ALL">All Districts</option>
            {DISTRICTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={replyFilter}
            onChange={(event) => setReplyFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-royal-700"
          >
            <option value="ALL">All Reply States</option>
            <option value="pending">Needs Official Reply</option>
            <option value="replied">Replied</option>
          </select>
        </div>
      </div>

      {/* Reviews Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No reviews match your filters"
          description="Clear the star or search filters to view citizen feedback entries."
          actionLabel="Reset Filters"
          onAction={() => {
            setStarFilter('ALL')
            setDistrictFilter('ALL')
            setReplyFilter('ALL')
            setSearch('')
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-slate-900">{item.citizen}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedComplaintId(item.id)}
                        className="rounded-md bg-royal-900/8 px-2 py-0.5 font-mono text-[11px] font-bold text-royal-800 hover:bg-royal-900 hover:text-white cursor-pointer"
                      >
                        {item.id}
                      </button>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {item.category} · {item.district} ({item.ward})
                    </p>
                  </div>
                  <div className="text-right">
                    <StarRating rating={item.feedback.rating} />
                    <p className="mt-1 text-[10px] text-slate-400">
                      {formatDateTime(item.feedback.at)}
                    </p>
                  </div>
                </div>

                <p className="mt-3 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                  &ldquo;{item.feedback.comment}&rdquo;
                </p>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                {item.feedback.reply ? (
                  <div className="rounded-xl bg-blue-50/70 p-3 text-xs ring-1 ring-blue-100">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-bold text-royal-900">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Official Reply · {item.feedback.reply.by}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {formatDateTime(item.feedback.reply.at)}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700">{item.feedback.reply.text}</p>
                  </div>
                ) : (
                  <form onSubmit={(event) => handleSendReply(event, item.id)} className="flex gap-2">
                    <input
                      type="text"
                      value={draftReplies[item.id] || ''}
                      onChange={(event) =>
                        setDraftReplies((prev) => ({ ...prev, [item.id]: event.target.value }))
                      }
                      placeholder="Write an official response to this citizen..."
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-800 outline-none focus:border-royal-700 focus:bg-white"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-royal-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-royal-800 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Reply
                    </button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
