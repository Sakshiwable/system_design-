import { BellRing, Clock, KeyRound, RotateCcw, Save, UserCog } from 'lucide-react'
import { useState } from 'react'
import { usePortal } from '../context/portalContext'
import { LANGUAGES, PRIORITIES } from '../data/constants'
import { cn } from '../lib/cn'
import { ConfirmDialog } from '../components/ui/Modal'

export function SettingsPage() {
  const { data, updateProfile, updatePassword, resetDemoData, pushToast } = usePortal()

  const [name, setName] = useState(data.profile.name)
  const [email, setEmail] = useState(data.profile.email)
  const [phone, setPhone] = useState(data.profile.phone)
  const [designation, setDesignation] = useState(data.profile.designation)
  const [department, setDepartment] = useState(data.profile.department)
  const [office, setOffice] = useState(data.profile.office)
  const [language, setLanguage] = useState(data.profile.language)

  const [notifications, setNotifications] = useState(data.profile.notifications)
  const [sla, setSla] = useState(data.profile.sla)

  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [pwError, setPwError] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  const handleSaveProfile = (event) => {
    event.preventDefault()
    if (!name.trim() || !email.trim()) {
      pushToast('Officer name and email cannot be empty.', 'error', 'Validation Error')
      return
    }
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      designation: designation.trim(),
      department: department.trim(),
      office: office.trim(),
      language,
    })
  }

  const handleToggleNotif = (key) => {
    const next = { ...notifications, [key]: !notifications[key] }
    setNotifications(next)
    updateProfile({ notifications: next })
  }

  const handleSaveSla = (event) => {
    event.preventDefault()
    const sanitized = {}
    for (const p of PRIORITIES) {
      const hours = Number(sla[p])
      if (!Number.isFinite(hours) || hours < 1 || hours > 720) {
        pushToast(`SLA target for ${p} must be between 1 and 720 hours.`, 'error', 'Invalid SLA')
        return
      }
      sanitized[p] = Math.round(hours)
    }
    updateProfile({ sla: sanitized })
  }

  const handlePasswordSubmit = (event) => {
    event.preventDefault()
    setPwError('')
    if (newPw !== confirmPw) {
      setPwError('New password and confirmation do not match.')
      return
    }
    const res = updatePassword(currentPw, newPw)
    if (!res.ok) {
      setPwError(res.error)
      return
    }
    setCurrentPw('')
    setNewPw('')
    setConfirmPw('')
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Left 2 cols: Profile & SLA */}
      <div className="space-y-6 lg:col-span-2">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
        >
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-royal-900/8 text-royal-800">
                <UserCog className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">Officer Profile &amp; Portal Locale</h2>
                <p className="text-xs text-slate-500">Identity displayed on replies, notes, and masthead</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Official Email</label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Desk Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Designation</label>
              <input
                type="text"
                value={designation}
                onChange={(event) => setDesignation(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Department</label>
              <input
                type="text"
                value={department}
                onChange={(event) => setDepartment(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Office Location</label>
              <input
                type="text"
                value={office}
                onChange={(event) => setOffice(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 outline-none focus:border-royal-700 focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-700">Masthead Language:</span>
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={cn(
                      'rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer',
                      language === lang ? 'bg-white text-royal-900 shadow-2xs' : 'text-slate-600',
                    )}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-royal-900 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-royal-800 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              Save Profile
            </button>
          </div>
        </form>

        {/* SLA Windows */}
        <form
          onSubmit={handleSaveSla}
          className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
        >
          <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">SLA Service Windows (Hours)</h2>
              <p className="text-xs text-slate-500">
                Target resolution window applied automatically to newly registered complaints
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {PRIORITIES.map((priority) => (
              <div key={priority} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <label className="block text-[11px] font-bold text-slate-600">{priority}</label>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={720}
                    value={sla[priority]}
                    onChange={(event) =>
                      setSla((prev) => ({ ...prev, [priority]: event.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 outline-none focus:border-royal-700"
                  />
                  <span className="text-[11px] text-slate-400">hrs</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-royal-900 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-royal-800 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              Save SLA Targets
            </button>
          </div>
        </form>
      </div>

      {/* Right Column: Notifications, Password, Reset */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <BellRing className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Alert Preferences</h2>
              <p className="text-xs text-slate-500">Channels for desk alerts</p>
            </div>
          </div>

          <div className="space-y-3">
            {[
              ['email', 'Email Notifications', 'Receive case updates on official email'],
              ['sms', 'SMS Gateway Alerts', 'Urgent mobile alerts for Critical cases'],
              ['escalation', 'Escalation Popups', 'Immediate alert when SLA is breached'],
              ['digest', 'Daily Evening Digest', 'End-of-shift summary at 6:00 PM IST'],
            ].map(([key, title, desc]) => {
              const enabled = Boolean(notifications[key])
              return (
                <div
                  key={key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-800">{title}</p>
                    <p className="text-[11px] text-slate-500">{desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => handleToggleNotif(key)}
                    className={cn(
                      'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition cursor-pointer',
                      enabled ? 'bg-royal-900' : 'bg-slate-300',
                    )}
                  >
                    <span
                      className={cn(
                        'inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform',
                        enabled ? 'translate-x-4.5' : 'translate-x-1',
                      )}
                    />
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        <form
          onSubmit={handlePasswordSubmit}
          className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
        >
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Desk Security</h2>
              <p className="text-xs text-slate-500">Update your portal login password</p>
            </div>
          </div>

          {pwError && (
            <p className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
              {pwError}
            </p>
          )}

          <div className="space-y-3">
            <input
              type="password"
              value={currentPw}
              onChange={(event) => setCurrentPw(event.target.value)}
              placeholder="Current password"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs outline-none focus:border-royal-700 focus:bg-white"
            />
            <input
              type="password"
              value={newPw}
              onChange={(event) => setNewPw(event.target.value)}
              placeholder="New password (min 6 chars)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs outline-none focus:border-royal-700 focus:bg-white"
            />
            <input
              type="password"
              value={confirmPw}
              onChange={(event) => setConfirmPw(event.target.value)}
              placeholder="Confirm new password"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs outline-none focus:border-royal-700 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-royal-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-royal-800 cursor-pointer"
          >
            Update Password
          </button>
        </form>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5">
          <h3 className="text-xs font-extrabold text-rose-900">Restore Demo Dataset</h3>
          <p className="mt-1 text-xs leading-relaxed text-rose-700/90">
            Reset all locally stored complaints, feedback replies, notes, and SLA settings back to the initial 108-case Maharashtra dataset.
          </p>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-rose-700 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemoData}
        title="Restore initial 181 demo dataset?"
        description="Any new complaints, status changes, notes, and feedback replies saved in your browser will be replaced with the fresh mock dataset."
        confirmLabel="Restore Demo Data"
        tone="danger"
      />
    </div>
  )
}
