import { CheckCircle2, Phone } from 'lucide-react'
import { useState } from 'react'
import { usePortal } from '../context/portalContext'
import { CATEGORIES, DISTRICTS, WARDS } from '../data/constants'
import { formatPhone } from '../lib/format'

export function CitizenRegisterComplaintPage({ onSuccess }) {
  const { citizenSession, createComplaint } = usePortal()

  const [district, setDistrict] = useState(DISTRICTS[0])
  const [ward, setWard] = useState(WARDS[DISTRICTS[0]][0])
  const [category, setCategory] = useState(CATEGORIES[0])
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [phoneDigits, setPhoneDigits] = useState(citizenSession?.phone || '')
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(null)

  const handleDistrictChange = (d) => {
    setDistrict(d)
    setWard(WARDS[d]?.[0] || '')
  }

  const validate = () => {
    const next = {}
    const clean = phoneDigits.replace(/\D/g, '')
    if (clean.length !== 10) next.phone = 'Enter a valid 10-digit mobile number.'
    if (subject.trim().length < 5) next.subject = 'Provide a clear complaint subject (min 5 characters).'
    if (description.trim().length < 10) next.description = 'Add a description of the issue (min 10 characters).'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!validate()) return
    const created = createComplaint({
      citizen: citizenSession?.name || 'Citizen',
      phone: formatPhone(phoneDigits.replace(/\D/g, '')),
      district,
      ward,
      category,
      priority: 'Medium',
      channel: 'Web Portal',
      subject,
      description,
    })
    setSubmitted(created)
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-5 text-xl font-extrabold text-slate-900">Complaint Registered!</h2>
        <p className="mt-2 text-sm text-slate-600">
          Your complaint has been registered with Case ID{' '}
          <span className="font-mono font-bold text-royal-900">{submitted.id}</span>.
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Assigned to <span className="font-semibold">{submitted.officer}</span> · SLA: {submitted.slaHours}h
        </p>
        <button
          type="button"
          onClick={() => { setSubmitted(null); setSubject(''); setDescription('') }}
          className="mt-6 rounded-xl bg-royal-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-royal-800 cursor-pointer"
        >
          Register Another Complaint
        </button>
        <button
          type="button"
          onClick={onSuccess}
          className="mt-3 text-xs font-semibold text-royal-700 hover:underline cursor-pointer"
        >
          Track this complaint →
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h2 className="text-lg font-extrabold text-slate-900">Register a New Complaint</h2>
        <p className="mt-1 text-xs text-slate-500">
          Submitting as <span className="font-semibold text-slate-700">{citizenSession?.name}</span>
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Mobile Number (+91) *</label>
            <div className="relative">
              <Phone className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                maxLength={10}
                value={phoneDigits}
                onChange={(e) => setPhoneDigits(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="98XXXXXXXX"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-8 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white focus:ring-2 focus:ring-royal-700/15"
              />
            </div>
            {errors.phone && <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.phone}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">District</label>
              <select
                value={district}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-royal-700 focus:bg-white"
              >
                {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Ward / Zone</label>
              <select
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-royal-700 focus:bg-white"
              >
                {(WARDS[district] || []).map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-royal-700 focus:bg-white"
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Complaint Subject *</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Short summary of the grievance"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white focus:ring-2 focus:ring-royal-700/15"
            />
            {errors.subject && <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.subject}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Detailed Description *</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the exact issue, location, and how long it has been occurring..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white focus:ring-2 focus:ring-royal-700/15"
            />
            {errors.description && <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.description}</p>}
          </div>

          <div className="flex items-center justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-royal-900 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-royal-800 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Submit Complaint
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
