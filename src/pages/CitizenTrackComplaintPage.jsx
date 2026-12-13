import { ClipboardList, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { usePortal } from '../context/portalContext'
import { PriorityBadge, SlaBadge, StatusBadge } from '../components/ui/Badges'
import { formatDateTime } from '../lib/format'

const DUMMY_COMPLAINTS = [
  {
    id: '181-23198',
    citizen: 'Rahul Sharma',
    subject: 'No water supply for 3 days in our area',
    category: 'Water Supply',
    district: 'Pune',
    ward: 'Kothrud',
    priority: 'High',
    status: 'In Progress',
    officer: 'Anjali Deshmukh',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    resolvedAt: null,
    slaHours: 48,
    history: [
      { at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), label: 'Registered', detail: 'Received through Web Portal and assigned to Anjali Deshmukh.' },
      { at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), label: 'In Progress', detail: 'Field team dispatched to Kothrud area.' },
    ],
  },
  {
    id: '181-23145',
    citizen: 'Rahul Sharma',
    subject: 'Street light not working near main road',
    category: 'Street Lighting',
    district: 'Pune',
    ward: 'Aundh',
    priority: 'Medium',
    status: 'Resolved',
    officer: 'Vikram Kulkarni',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    resolvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    slaHours: 72,
    history: [
      { at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), label: 'Registered', detail: 'Received through Web Portal.' },
      { at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), label: 'In Progress', detail: 'Electrician assigned.' },
      { at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), label: 'Resolved', detail: 'Street light repaired and tested.' },
    ],
  },
]

export function CitizenTrackComplaintPage() {
  const { data, citizenSession } = usePortal()
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState(null)

  const myComplaints = useMemo(() => {
    const fromStore = data.complaints.filter(
      (c) => c.citizen?.toLowerCase() === citizenSession?.name?.toLowerCase()
    )
    const combined = [...fromStore, ...DUMMY_COMPLAINTS.filter(
      (d) => !fromStore.find((f) => f.id === d.id)
    )]
    if (!search.trim()) return combined
    const q = search.toLowerCase()
    return combined.filter(
      (c) => c.id.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
    )
  }, [data.complaints, citizenSession?.name, search])

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Track Your Complaints</h2>
          <p className="mt-0.5 text-xs text-slate-500">{myComplaints.length} complaint{myComplaints.length !== 1 ? 's' : ''} found</p>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, subject, category..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-8 text-xs text-slate-800 outline-none focus:border-royal-700 focus:ring-2 focus:ring-royal-700/15 sm:w-64"
          />
        </div>
      </div>

      {myComplaints.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white py-16 text-center">
          <ClipboardList className="h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-600">No complaints found</p>
          <p className="mt-1 text-xs text-slate-400">Try a different search or register a new complaint.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {myComplaints.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
              <button
                type="button"
                onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                className="w-full text-left px-5 py-4 transition hover:bg-slate-50/60 cursor-pointer"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-royal-900">{item.id}</span>
                      <StatusBadge status={item.status} size="xs" />
                      <PriorityBadge priority={item.priority} size="xs" />
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900 truncate max-w-sm">{item.subject}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {item.category} · {item.district}, {item.ward}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <SlaBadge complaint={item} />
                    <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(item.createdAt)}</p>
                  </div>
                </div>
              </button>

              {expanded === item.id && (
                <div className="border-t border-slate-100 px-5 py-4 bg-slate-50/40">
                  <div className="mb-3 flex flex-wrap gap-4 text-xs text-slate-600">
                    <span>Assigned to: <span className="font-semibold text-slate-800">{item.officer}</span></span>
                    <span>Last updated: <span className="font-semibold text-slate-800">{formatDateTime(item.updatedAt)}</span></span>
                    {item.resolvedAt && (
                      <span>Resolved: <span className="font-semibold text-emerald-700">{formatDateTime(item.resolvedAt)}</span></span>
                    )}
                  </div>
                  <p className="mb-3 text-[11px] font-bold tracking-wider text-slate-400 uppercase">Timeline</p>
                  <ol className="space-y-3">
                    {item.history.map((h, i) => (
                      <li key={i} className="flex gap-3 text-xs">
                        <div className="flex flex-col items-center">
                          <span className="h-2.5 w-2.5 rounded-full bg-royal-700 mt-0.5 shrink-0" />
                          {i < item.history.length - 1 && <span className="w-px flex-1 bg-slate-200 mt-1" />}
                        </div>
                        <div className="pb-2">
                          <p className="font-bold text-slate-800">{h.label}</p>
                          <p className="text-slate-500">{h.detail}</p>
                          <p className="mt-0.5 text-[10px] text-slate-400">{formatDateTime(h.at)}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
