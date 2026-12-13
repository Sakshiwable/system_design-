import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Download,
  FilterX,
  FolderKanban,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { usePortal } from '../context/portalContext'
import {
  CATEGORIES,
  CATEGORY_ICONS,
  CHANNELS,
  DISTRICTS,
  OFFICERS,
  PRIORITIES,
  STATUSES,
} from '../data/constants'
import { dueAt, isWithinSla } from '../lib/analytics'
import { cn } from '../lib/cn'
import { complaintsToCsv, downloadCsv } from '../lib/csv'
import { formatDateTime } from '../lib/format'
import { PriorityBadge, SlaBadge, StatusBadge } from '../components/ui/Badges'
import { EmptyState, SkeletonTable } from '../components/ui/FeedbackStates'

const PRIORITY_RANK = { Critical: 4, High: 3, Medium: 2, Low: 1 }

export function ComplaintsPage() {
  const {
    data,
    complaintFilters,
    setComplaintFilters,
    setSelectedComplaintId,
    setIsCreateOpen,
    pushToast,
  } = usePortal()

  const {
    search,
    status: statusFilter,
    category: categoryFilter,
    priority: priorityFilter,
    district: districtFilter,
    officer: officerFilter,
    channel: channelFilter,
    sla: slaFilter,
  } = complaintFilters

  const [sortBy, setSortBy] = useState('createdAt')
  const [sortDir, setSortDir] = useState('desc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(false)

  const updateFilter = (key, value) => {
    setComplaintFilters((prev) => ({ ...prev, [key]: value }))
    setPage(1)
  }

  const hasActiveFilters =
    search.trim() !== '' ||
    statusFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    priorityFilter !== 'ALL' ||
    districtFilter !== 'ALL' ||
    officerFilter !== 'ALL' ||
    channelFilter !== 'ALL' ||
    slaFilter !== 'ALL'

  const clearFilters = () => {
    setComplaintFilters({
      search: '',
      status: 'ALL',
      category: 'ALL',
      priority: 'ALL',
      district: 'ALL',
      officer: 'ALL',
      channel: 'ALL',
      sla: 'ALL',
    })
    setPage(1)
  }

  const triggerRefresh = () => {
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      pushToast('Complaint register synced.', 'info')
    }, 350)
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const rows = data.complaints.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false
      if (categoryFilter !== 'ALL' && item.category !== categoryFilter) return false
      if (priorityFilter !== 'ALL' && item.priority !== priorityFilter) return false
      if (districtFilter !== 'ALL' && item.district !== districtFilter) return false
      if (officerFilter !== 'ALL' && item.officer !== officerFilter) return false
      if (channelFilter !== 'ALL' && item.channel !== channelFilter) return false
      if (slaFilter === 'within' && !isWithinSla(item)) return false
      if (slaFilter === 'breached' && isWithinSla(item)) return false
      if (q) {
        const hay = `${item.id} ${item.citizen} ${item.phone} ${item.subject} ${item.district} ${item.ward} ${item.officer} ${item.category}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return rows.sort((a, b) => {
      let cmp = 0
      if (sortBy === 'id') cmp = a.id.localeCompare(b.id)
      else if (sortBy === 'priority') cmp = (PRIORITY_RANK[a.priority] || 0) - (PRIORITY_RANK[b.priority] || 0)
      else if (sortBy === 'status') cmp = a.status.localeCompare(b.status)
      else if (sortBy === 'due') cmp = dueAt(a).getTime() - dueAt(b).getTime()
      else cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [
    data.complaints,
    search,
    statusFilter,
    categoryFilter,
    priorityFilter,
    districtFilter,
    officerFilter,
    channelFilter,
    slaFilter,
    sortBy,
    sortDir,
  ])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, safePage, pageSize])

  const toggleSort = (column) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(column)
      setSortDir('desc')
    }
    setPage(1)
  }

  const handleExportCsv = () => {
    downloadCsv(`181-complaints-${new Date().toISOString().slice(0, 10)}.csv`, complaintsToCsv(filtered))
    pushToast(`Exported ${filtered.length} complaint records to CSV.`, 'success', 'Export Complete')
  }

  return (
    <div className="space-y-5">
      {/* Toolbar & Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(event) => updateFilter('search', event.target.value)}
              placeholder="Search by Case ID, citizen name, mobile, subject, district, ward, or officer..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-10 text-xs text-slate-900 outline-none transition focus:border-royal-700 focus:bg-white focus:ring-2 focus:ring-royal-700/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={triggerRefresh}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
              Sync
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!filtered.length}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-royal-900 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-royal-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              New Complaint
            </button>
          </div>
        </div>

        {/* Multi-select Dropdown Filters */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          <select
            value={statusFilter}
            onChange={(event) => updateFilter('status', event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-royal-700 focus:bg-white"
          >
            <option value="ALL">All Statuses</option>
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(event) => updateFilter('priority', event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-royal-700 focus:bg-white"
          >
            <option value="ALL">All Priorities</option>
            {PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(event) => updateFilter('category', event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-royal-700 focus:bg-white"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={districtFilter}
            onChange={(event) => updateFilter('district', event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-royal-700 focus:bg-white"
          >
            <option value="ALL">All Districts</option>
            {DISTRICTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={officerFilter}
            onChange={(event) => updateFilter('officer', event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-royal-700 focus:bg-white"
          >
            <option value="ALL">All Officers</option>
            {OFFICERS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={channelFilter}
            onChange={(event) => updateFilter('channel', event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-royal-700 focus:bg-white"
          >
            <option value="ALL">All Channels</option>
            {CHANNELS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={slaFilter}
            onChange={(event) => updateFilter('sla', event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-royal-700 focus:bg-white"
          >
            <option value="ALL">All SLA States</option>
            <option value="within">Within SLA</option>
            <option value="breached">Window Missed</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-900">{filtered.length}</strong> of{' '}
            <strong className="text-slate-900">{data.complaints.length}</strong> complaints
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              <FilterX className="h-3.5 w-3.5" />
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        {loading ? (
          <SkeletonTable rows={8} />
        ) : paginated.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No complaints match your filters"
              description="Try clearing a filter or searching with another Case ID, citizen name, or district."
              actionLabel="Reset Filters"
              onAction={clearFilters}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/90 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('id')}
                      className="inline-flex items-center gap-1 hover:text-royal-900 cursor-pointer"
                    >
                      Case ID
                      <ArrowDownUp className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5">Citizen &amp; Grievance</th>
                  <th className="px-4 py-3.5">Category &amp; District</th>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('priority')}
                      className="inline-flex items-center gap-1 hover:text-royal-900 cursor-pointer"
                    >
                      Priority
                      <ArrowDownUp className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-royal-900 cursor-pointer"
                    >
                      Status
                      <ArrowDownUp className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5">Officer</th>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('createdAt')}
                      className="inline-flex items-center gap-1 hover:text-royal-900 cursor-pointer"
                    >
                      Opened / SLA
                      <ArrowDownUp className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.map((item) => {
                  const CatIcon = CATEGORY_ICONS[item.category] || FolderKanban
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedComplaintId(item.id)}
                      className="transition hover:bg-blue-50/40 cursor-pointer"
                    >
                      <td className="px-5 py-3.5 font-mono font-extrabold text-royal-900">{item.id}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">{item.citizen}</p>
                        <p className="max-w-xs truncate text-[11px] text-slate-500">{item.subject}</p>
                        <p className="text-[10px] text-slate-400">{item.phone}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                          <CatIcon className="h-3.5 w-3.5 text-royal-700" />
                          {item.category}
                        </span>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {item.district} · {item.ward}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <PriorityBadge priority={item.priority} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-800">{item.officer}</p>
                        <p className="text-[10px] text-slate-400">{item.channel}</p>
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
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-royal-800 transition hover:bg-royal-900 hover:text-white cursor-pointer"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {filtered.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-5 py-3.5 text-xs sm:flex-row">
            <div className="flex items-center gap-2 text-slate-600">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value))
                  setPage(1)
                }}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800 outline-none"
              >
                {[10, 20, 50].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <span className="ml-2 text-slate-500">
                Page <strong className="text-slate-900">{safePage}</strong> of{' '}
                <strong className="text-slate-900">{totalPages}</strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
