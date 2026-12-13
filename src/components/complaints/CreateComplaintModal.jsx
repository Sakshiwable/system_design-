import { CheckCircle2, Phone, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { usePortal } from '../../context/portalContext'
import { CATEGORIES, CHANNELS, DISTRICTS, OFFICERS, PRIORITIES, WARDS } from '../../data/constants'
import { suggestOfficer } from '../../lib/analytics'
import { formatPhone } from '../../lib/format'
import { Modal } from '../ui/Modal'

function CreateComplaintForm({ onClose }) {
  const { data, createComplaint, setSelectedComplaintId } = usePortal()

  const [citizen, setCitizen] = useState('')
  const [phoneDigits, setPhoneDigits] = useState('')
  const [district, setDistrict] = useState(DISTRICTS[0])
  const [ward, setWard] = useState(WARDS[DISTRICTS[0]][0])
  const [category, setCategory] = useState(CATEGORIES[0])
  const [priority, setPriority] = useState('Medium')
  const [channel, setChannel] = useState(CHANNELS[0])
  const [officer, setOfficer] = useState(() => suggestOfficer(data.complaints, OFFICERS))
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState({})

  const handleDistrictChange = (nextDistrict) => {
    setDistrict(nextDistrict)
    setWard(WARDS[nextDistrict]?.[0] || '')
  }

  const validate = () => {
    const next = {}
    if (citizen.trim().length < 3) next.citizen = 'Enter the citizen full name (min 3 characters).'
    const cleanDigits = phoneDigits.replace(/\D/g, '')
    if (cleanDigits.length !== 10) next.phone = 'Enter a valid 10-digit Indian mobile number.'
    if (subject.trim().length < 5) next.subject = 'Provide a clear complaint subject.'
    if (description.trim().length < 10) next.description = 'Add a short description of the issue (min 10 characters).'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!validate()) return
    const cleanDigits = phoneDigits.replace(/\D/g, '')
    const created = createComplaint({
      citizen,
      phone: formatPhone(cleanDigits),
      district,
      ward,
      category,
      priority,
      channel,
      officer,
      subject,
      description,
    })

    onClose()
    setSelectedComplaintId(created.id)
  }

  const slaTarget = data.profile?.sla?.[priority] ?? 48

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Citizen Full Name *</label>
          <input
            type="text"
            value={citizen}
            onChange={(event) => setCitizen(event.target.value)}
            placeholder="e.g., Rohan Deshmukh"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white focus:ring-2 focus:ring-royal-700/15"
          />
          {errors.citizen && <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.citizen}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Mobile Number (+91) *</label>
          <div className="relative">
            <Phone className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="tel"
              maxLength={10}
              value={phoneDigits}
              onChange={(event) => setPhoneDigits(event.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="98XXXXXXXX"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-8 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white focus:ring-2 focus:ring-royal-700/15"
            />
          </div>
          {errors.phone && <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.phone}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">District</label>
          <select
            value={district}
            onChange={(event) => handleDistrictChange(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-royal-700 focus:bg-white"
          >
            {DISTRICTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Ward / Zone</label>
          <select
            value={ward}
            onChange={(event) => setWard(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-royal-700 focus:bg-white"
          >
            {(WARDS[district] || []).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Intake Channel</label>
          <select
            value={channel}
            onChange={(event) => setChannel(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-royal-700 focus:bg-white"
          >
            {CHANNELS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-royal-700 focus:bg-white"
          >
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Priority</label>
          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-royal-700 focus:bg-white"
          >
            {PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Assigned Officer</label>
          <select
            value={officer}
            onChange={(event) => setOfficer(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-royal-700 focus:bg-white"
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
        <label className="mb-1 block text-xs font-semibold text-slate-700">Complaint Subject *</label>
        <input
          type="text"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="Short summary of the grievance"
          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white focus:ring-2 focus:ring-royal-700/15"
        />
        {errors.subject && <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.subject}</p>}
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">Detailed Description &amp; Landmark *</label>
        <textarea
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe the exact spot, duration of issue, and citizen availability..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white focus:ring-2 focus:ring-royal-700/15"
        />
        {errors.description && <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.description}</p>}
      </div>

      <div className="flex items-center justify-between rounded-xl bg-blue-50/70 px-3.5 py-2.5 text-xs text-royal-900 ring-1 ring-blue-100">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <UserPlus className="h-3.5 w-3.5 text-royal-700" />
          Smart Queue Suggestion: {officer}
        </span>
        <span className="font-bold">SLA Target: {slaTarget} hours</span>
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-royal-900 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-royal-800 cursor-pointer"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          Register Case
        </button>
      </div>
    </form>
  )
}

export function CreateComplaintModal() {
  const { isCreateOpen, setIsCreateOpen } = usePortal()

  return (
    <Modal
      open={isCreateOpen}
      onClose={() => setIsCreateOpen(false)}
      title="Register New 181 Complaint"
      subtitle="Log a citizen grievance and auto-assign an SLA service window."
      maxWidth="max-w-2xl"
    >
      {isCreateOpen && <CreateComplaintForm onClose={() => setIsCreateOpen(false)} />}
    </Modal>
  )
}
