import {
  Calendar,
  CheckCircle2,
  MapPin,
  MessageSquarePlus,
  Phone,
  Send,
  ShieldCheck,
  StickyNote,
  User,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { usePortal } from '../../context/portalContext'
import { OFFICERS, PRIORITIES, STATUSES } from '../../data/constants'
import { dueAt } from '../../lib/analytics'
import { formatDateTime } from '../../lib/format'
import { PriorityBadge, SlaBadge, StarRating, StatusBadge } from '../ui/Badges'
import { ConfirmDialog } from '../ui/Modal'

function ComplaintDetailPanel({ complaint, onClose }) {
  const {
    updateComplaintStatus,
    addComplaintNote,
    submitFeedbackReply,
    recordCitizenFeedback,
  } = usePortal()

  const [status, setStatus] = useState(complaint.status)
  const [officer, setOfficer] = useState(complaint.officer)
  const [priority, setPriority] = useState(complaint.priority)
  const [remark, setRemark] = useState('')
  const [noteText, setNoteText] = useState('')
  const [replyText, setReplyText] = useState('')
  const [newRating, setNewRating] = useState(5)
  const [newComment, setNewComment] = useState('')
  const [confirmAction, setConfirmAction] = useState(false)

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const applyWorkflowUpdate = () => {
    updateComplaintStatus(complaint.id, { status, officer, priority, remark })
    setRemark('')
  }

  const handleWorkflowSubmit = (event) => {
    event.preventDefault()
    const needsConfirm =
      (status === 'Escalated' || status === 'Closed') && status !== complaint.status
    if (needsConfirm) {
      setConfirmAction(true)
      return
    }
    applyWorkflowUpdate()
  }

  const handleAddNote = (event) => {
    event.preventDefault()
    if (!noteText.trim()) return
    addComplaintNote(complaint.id, noteText)
    setNoteText('')
  }

  const handleReplySubmit = (event) => {
    event.preventDefault()
    if (!replyText.trim()) return
    submitFeedbackReply(complaint.id, replyText)
    setReplyText('')
  }

  const handleFeedbackLog = (event) => {
    event.preventDefault()
    recordCitizenFeedback(complaint.id, newRating, newComment)
    setNewComment('')
  }

  const isDone = complaint.status === 'Resolved' || complaint.status === 'Closed'

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        className="fixed inset-0 bg-royal-950/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50/80 px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-extrabold text-royal-900">
                {complaint.id}
              </span>
              <StatusBadge status={complaint.status} />
              <PriorityBadge priority={complaint.priority} />
            </div>
            <h2 className="mt-1.5 text-base font-extrabold text-slate-900">
              {complaint.subject}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case file"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* SLA Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="space-y-1">
              <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                Service Window ({complaint.slaHours}h target)
              </p>
              <div className="flex items-center gap-2">
                <SlaBadge complaint={complaint} />
                <span className="text-xs text-slate-500">
                  Due {formatDateTime(dueAt(complaint).toISOString())}
                </span>
              </div>
            </div>
            <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
              {complaint.channel}
            </span>
          </div>

          {/* Citizen & Location Metadata */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 p-4 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-royal-700" />
              <div>
                <p className="text-[11px] text-slate-400">Citizen</p>
                <p className="font-bold text-slate-900">{complaint.citizen}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-royal-700" />
              <div>
                <p className="text-[11px] text-slate-400">Registered Phone</p>
                <p className="font-semibold text-slate-800">{complaint.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-royal-700" />
              <div>
                <p className="text-[11px] text-slate-400">District &amp; Ward</p>
                <p className="font-semibold text-slate-800">
                  {complaint.district} · {complaint.ward}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-royal-700" />
              <div>
                <p className="text-[11px] text-slate-400">Registered On</p>
                <p className="font-semibold text-slate-800">
                  {formatDateTime(complaint.createdAt)}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
              Grievance Description
            </h3>
            <p className="mt-2 rounded-2xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">
              {complaint.description}
            </p>
          </div>

          {/* Workflow Status Update Form */}
          <form
            onSubmit={handleWorkflowSubmit}
            className="space-y-3 rounded-2xl border border-blue-100 bg-blue-50/40 p-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-royal-900">
                <ShieldCheck className="h-4 w-4 text-royal-700" />
                Redressal Action &amp; Status Management
              </h3>
              <span className="text-[11px] font-medium text-slate-500">
                {complaint.category}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">Status</label>
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-royal-700"
                >
                  {STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">Priority</label>
                <select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-royal-700"
                >
                  {PRIORITIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Assigned Officer
                </label>
                <select
                  value={officer}
                  onChange={(event) => setOfficer(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-royal-700"
                >
                  {OFFICERS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <input
                type="text"
                value={remark}
                onChange={(event) => setRemark(event.target.value)}
                placeholder="Optional field action or closure remark..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-royal-700"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-royal-900 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-royal-800 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Save Case Update
              </button>
            </div>
          </form>

          {/* Internal Officer Notes */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-400 uppercase">
              <StickyNote className="h-3.5 w-3.5" />
              Internal Desk Notes ({complaint.notes.length})
            </h3>
            {complaint.notes.length > 0 && (
              <div className="space-y-2">
                {complaint.notes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-3 text-xs"
                  >
                    <p className="text-slate-800">{note.text}</p>
                    <p className="mt-1 text-[10px] font-medium text-slate-500">
                      {note.author} · {formatDateTime(note.at)}
                    </p>
                  </div>
                ))}
              </div>
            )}
            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                type="text"
                value={noteText}
                onChange={(event) => setNoteText(event.target.value)}
                placeholder="Add an internal ward/officer note..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-800 outline-none focus:border-royal-700 focus:bg-white"
              />
              <button
                type="submit"
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-royal-900 transition hover:bg-slate-50 cursor-pointer"
              >
                Add Note
              </button>
            </form>
          </div>

          {/* Citizen Feedback */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-400 uppercase">
              <MessageSquarePlus className="h-3.5 w-3.5" />
              Citizen Feedback
            </h3>
            {complaint.feedback ? (
              <div className="space-y-3 rounded-2xl border border-slate-200 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <StarRating rating={complaint.feedback.rating} size="lg" />
                  <span className="text-[11px] text-slate-400">
                    {formatDateTime(complaint.feedback.at)}
                  </span>
                </div>
                <p className="leading-relaxed text-slate-700">
                  &ldquo;{complaint.feedback.comment}&rdquo;
                </p>
                {complaint.feedback.reply ? (
                  <div className="rounded-xl bg-blue-50/70 p-3 ring-1 ring-blue-100">
                    <p className="text-[11px] font-bold text-royal-900">
                      Official Reply · {complaint.feedback.reply.by}
                    </p>
                    <p className="mt-1 text-slate-700">{complaint.feedback.reply.text}</p>
                  </div>
                ) : (
                  <form onSubmit={handleReplySubmit} className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(event) => setReplyText(event.target.value)}
                      placeholder="Write an official officer reply..."
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-royal-700 focus:bg-white"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-xl bg-royal-900 px-3 py-2 text-xs font-semibold text-white hover:bg-royal-800 cursor-pointer"
                    >
                      <Send className="h-3 w-3" />
                      Reply
                    </button>
                  </form>
                )}
              </div>
            ) : isDone ? (
              <form
                onSubmit={handleFeedbackLog}
                className="space-y-2.5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-4 text-xs"
              >
                <p className="font-semibold text-slate-700">
                  No citizen rating recorded yet. Log follow-up call feedback:
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Rating:</span>
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setNewRating(num)}
                      className={`rounded-lg px-2 py-1 text-xs font-bold cursor-pointer ${
                        newRating === num
                          ? 'bg-amber-400 text-royal-950'
                          : 'bg-white text-slate-600 ring-1 ring-slate-200'
                      }`}
                    >
                      {num}★
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(event) => setNewComment(event.target.value)}
                    placeholder="Citizen feedback comment..."
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-royal-700"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-royal-900 px-3 py-2 text-xs font-bold text-white hover:bg-royal-800 cursor-pointer"
                  >
                    Save Rating
                  </button>
                </div>
              </form>
            ) : (
              <p className="rounded-xl bg-slate-50 px-3.5 py-3 text-xs text-slate-500">
                Feedback becomes available once the complaint is Resolved or Closed.
              </p>
            )}
          </div>

          {/* Audit Timeline */}
          <div className="space-y-3 pb-4">
            <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
              Case Audit Timeline
            </h3>
            <div className="space-y-3 border-l-2 border-slate-200 pl-4">
              {complaint.history.map((entry, idx) => (
                <div key={idx} className="relative text-xs">
                  <span className="absolute top-1 -left-[21px] h-2.5 w-2.5 rounded-full bg-royal-700 ring-4 ring-white" />
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{entry.label}</span>
                    <span className="text-[10px] text-slate-400">{formatDateTime(entry.at)}</span>
                  </div>
                  <p className="mt-0.5 text-slate-600">{entry.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      <ConfirmDialog
        open={confirmAction}
        onClose={() => setConfirmAction(false)}
        onConfirm={applyWorkflowUpdate}
        title={`Confirm ${status} status for ${complaint.id}?`}
        description={
          status === 'Escalated'
            ? 'Escalating this complaint alerts senior officers and flags the case as urgent.'
            : 'Closing this complaint marks the redressal cycle complete and opens citizen feedback.'
        }
        confirmLabel={`Set to ${status}`}
        tone={status === 'Escalated' ? 'danger' : 'warning'}
      />
    </div>
  )
}

export function ComplaintDetailDrawer() {
  const { selectedComplaint, setSelectedComplaintId } = usePortal()
  if (!selectedComplaint) return null

  return (
    <ComplaintDetailPanel
      key={`${selectedComplaint.id}-${selectedComplaint.updatedAt}`}
      complaint={selectedComplaint}
      onClose={() => setSelectedComplaintId(null)}
    />
  )
}
