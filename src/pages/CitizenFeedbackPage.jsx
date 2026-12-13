import { CheckCircle2, MessageSquareHeart, Star } from 'lucide-react'
import { useState } from 'react'
import { usePortal } from '../context/portalContext'
import { cn } from '../lib/cn'

const ASPECTS = ['Overall Experience', 'Response Time', 'Officer Behaviour', 'Issue Resolution', 'Communication']

export function CitizenFeedbackPage() {
  const { pushToast } = usePortal()
  const [ratings, setRatings] = useState({ overall: 0, response: 0, behaviour: 0, resolution: 0, communication: 0 })
  const [hovered, setHovered] = useState({})
  const [complaintId, setComplaintId] = useState('')
  const [suggestion, setSuggestion] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const ratingKeys = ['overall', 'response', 'behaviour', 'resolution', 'communication']

  const handleSubmit = (event) => {
    event.preventDefault()
    if (ratings.overall === 0) {
      pushToast('Please provide an overall rating before submitting.', 'warning', 'Rating Required')
      return
    }
    setSubmitted(true)
    pushToast('Thank you for your feedback!', 'success', 'Feedback Submitted')
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-500">
          <MessageSquareHeart className="h-8 w-8" />
        </div>
        <h2 className="mt-5 text-xl font-extrabold text-slate-900">Thank You for Your Feedback!</h2>
        <p className="mt-2 text-sm text-slate-600 max-w-sm">
          Your feedback helps us improve the 181 Grievance Redressal System for all citizens.
        </p>
        <div className="mt-4 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              className={cn('h-6 w-6', s <= ratings.overall ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-300')}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => { setSubmitted(false); setRatings({ overall: 0, response: 0, behaviour: 0, resolution: 0, communication: 0 }); setSuggestion(''); setComplaintId('') }}
          className="mt-6 rounded-xl bg-royal-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-royal-800 cursor-pointer"
        >
          Submit Another Feedback
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h2 className="text-lg font-extrabold text-slate-900">Give Feedback</h2>
        <p className="mt-1 text-xs text-slate-500">
          Share your experience with the 181 complaint resolution process.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Complaint ID (optional) */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Complaint ID <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            type="text"
            value={complaintId}
            onChange={(e) => setComplaintId(e.target.value)}
            placeholder="e.g. 181-23198"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white focus:ring-2 focus:ring-royal-700/15"
          />
          <p className="mt-1 text-[11px] text-slate-400">Link your feedback to a specific complaint case.</p>
        </div>

        {/* Star Ratings */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <p className="mb-4 text-xs font-bold text-slate-700">Rate Your Experience</p>
          <div className="space-y-4">
            {ASPECTS.map((aspect, idx) => {
              const key = ratingKeys[idx]
              return (
                <div key={key} className="flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-slate-700 w-36 shrink-0">{aspect}</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatings((prev) => ({ ...prev, [key]: star }))}
                        onMouseEnter={() => setHovered((prev) => ({ ...prev, [key]: star }))}
                        onMouseLeave={() => setHovered((prev) => ({ ...prev, [key]: 0 }))}
                        className="cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={cn(
                            'h-6 w-6 transition-colors',
                            star <= (hovered[key] || ratings[key])
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-slate-100 text-slate-300',
                          )}
                        />
                      </button>
                    ))}
                    {ratings[key] > 0 && (
                      <span className="ml-2 text-[11px] font-semibold text-slate-500">
                        {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][ratings[key]]}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Suggestions */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Suggestions &amp; Comments <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            rows={4}
            value={suggestion}
            onChange={(e) => setSuggestion(e.target.value)}
            placeholder="Share any suggestions to improve the grievance redressal process..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white focus:ring-2 focus:ring-royal-700/15"
          />
        </div>

        <div className="flex items-center justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-royal-900 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-royal-800 cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Submit Feedback
          </button>
        </div>
      </form>
    </div>
  )
}
