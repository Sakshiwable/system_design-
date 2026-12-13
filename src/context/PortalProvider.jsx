import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PortalContext } from './portalContext'
import { DEFAULT_EMAIL, SLA_HOURS } from '../data/constants'
import { createInitialState } from '../data/seed'
import { clearSession, loadData, readSession, saveData, writeSession } from '../data/storage'
import { suggestOfficer } from '../lib/analytics'
import { OFFICERS } from '../data/constants'

const CITIZEN_CREDS = [
  { email: 'citizen@example.com', password: 'Citizen@181', name: 'Rahul Sharma', phone: '9876543210' },
  { email: 'priya.patil@gmail.com', password: 'Citizen@181', name: 'Priya Patil', phone: '9823456789' },
]

export function PortalProvider({ children }) {
  const initialLoad = useMemo(() => loadData(), [])
  const [data, setData] = useState(initialLoad.state)
  const [session, setSession] = useState(() => readSession())
  const [citizenSession, setCitizenSession] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('citizen-session-181') || 'null') } catch { return null }
  })
  const [toasts, setToasts] = useState([])
  const [selectedComplaintId, setSelectedComplaintId] = useState(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [complaintFilters, setComplaintFilters] = useState({
    search: '',
    status: 'ALL',
    category: 'ALL',
    priority: 'ALL',
    district: 'ALL',
    officer: 'ALL',
    channel: 'ALL',
    sla: 'ALL',
  })
  const notifiedStorageError = useRef(false)

  const pushToast = useCallback((message, type = 'success', title = null) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setToasts((prev) => [...prev, { id, message, type, title }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id))
    }, 4200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  useEffect(() => {
    if (initialLoad.error && !notifiedStorageError.current) {
      notifiedStorageError.current = true
      pushToast(initialLoad.error, 'warning', 'Storage Notice')
    }
  }, [initialLoad.error, pushToast])

  useEffect(() => {
    saveData(data)
  }, [data])

  const citizenLogin = useCallback((email, password) => {
    const found = CITIZEN_CREDS.find(
      (c) => c.email.toLowerCase() === email.trim().toLowerCase() && c.password === password
    )
    if (!found) return { ok: false, error: 'Invalid citizen email or password.' }
    const sess = { email: found.email, name: found.name, phone: found.phone, signedInAt: new Date().toISOString() }
    sessionStorage.setItem('citizen-session-181', JSON.stringify(sess))
    setCitizenSession(sess)
    pushToast(`Welcome, ${found.name}!`, 'success', 'Citizen Sign In')
    return { ok: true }
  }, [pushToast])

  const citizenLogout = useCallback(() => {
    sessionStorage.removeItem('citizen-session-181')
    setCitizenSession(null)
    pushToast('You have been signed out.', 'info', 'Signed Out')
  }, [pushToast])

  const login = useCallback(
    (email, password, remember) => {
      const normalizedEmail = String(email || '').trim().toLowerCase()
      const expectedEmail = (data.profile?.email || DEFAULT_EMAIL).trim().toLowerCase()
      if (normalizedEmail !== expectedEmail && normalizedEmail !== DEFAULT_EMAIL.toLowerCase()) {
        return { ok: false, error: 'Unrecognised officer email address.' }
      }
      if (password !== data.password) {
        return { ok: false, error: 'Incorrect password. Please check your credentials.' }
      }
      const nextSession = {
        email: data.profile?.email || DEFAULT_EMAIL,
        name: data.profile?.name || 'Admin User',
        signedInAt: new Date().toISOString(),
        remember: Boolean(remember),
      }
      writeSession(nextSession)
      setSession(nextSession)
      pushToast(`Welcome back, ${nextSession.name}.`, 'success', 'Signed In')
      return { ok: true }
    },
    [data.password, data.profile?.email, data.profile?.name, pushToast],
  )

  const logout = useCallback(() => {
    clearSession()
    setSession(null)
    setSelectedComplaintId(null)
    pushToast('You have been securely signed out of the 181 desk.', 'info', 'Signed Out')
  }, [pushToast])

  const setActivePage = useCallback((page) => {
    setData((prev) => ({ ...prev, lastPage: page }))
  }, [])

  const navigateToComplaints = useCallback((preset = null) => {
    setComplaintFilters({
      search: preset?.search || '',
      status: preset?.status || 'ALL',
      category: preset?.category || 'ALL',
      priority: preset?.priority || 'ALL',
      district: preset?.district || 'ALL',
      officer: preset?.officer || 'ALL',
      channel: preset?.channel || 'ALL',
      sla: preset?.sla || 'ALL',
    })
    setData((prev) => ({ ...prev, lastPage: 'complaints' }))
  }, [])

  const createComplaint = useCallback(
    (payload) => {
      const now = new Date().toISOString()
      const maxNum = data.complaints.reduce((max, item) => {
        const num = Number(String(item.id).replace('181-', ''))
        return Number.isFinite(num) && num > max ? num : max
      }, 23200)
      const id = `181-${maxNum + 1}`
      const priority = payload.priority || 'Medium'
      const slaHours = data.profile?.sla?.[priority] ?? SLA_HOURS[priority] ?? 48
      const officer = payload.officer || suggestOfficer(data.complaints, OFFICERS)

      const newComplaint = {
        id,
        citizen: payload.citizen.trim(),
        phone: payload.phone.trim(),
        district: payload.district,
        ward: payload.ward,
        category: payload.category,
        priority,
        status: 'Pending',
        subject: payload.subject.trim(),
        description: payload.description.trim(),
        channel: payload.channel || '181 Helpline',
        officer,
        createdAt: now,
        updatedAt: now,
        resolvedAt: null,
        slaHours,
        history: [
          {
            at: now,
            label: 'Registered',
            detail: `Received through ${payload.channel || '181 Helpline'} and assigned to ${officer}.`,
          },
        ],
        notes: [],
        feedback: null,
      }

      const notification = {
        id: `ntf-${Date.now()}`,
        complaintId: id,
        title: priority === 'Critical' ? 'Critical complaint logged' : 'New complaint registered',
        body: `${newComplaint.citizen} · ${newComplaint.category} · ${newComplaint.district}`,
        at: now,
        read: false,
      }

      setData((prev) => ({
        ...prev,
        complaints: [newComplaint, ...prev.complaints],
        notifications: [notification, ...prev.notifications].slice(0, 25),
      }))
      pushToast(`Case ${id} registered and assigned to ${officer}.`, 'success', 'Complaint Registered')
      return newComplaint
    },
    [data.complaints, data.profile?.sla, pushToast],
  )

  const updateComplaintStatus = useCallback(
    (id, { status, officer, priority, remark }) => {
      const now = new Date().toISOString()
      let updatedCase = null

      setData((prev) => {
        const complaints = prev.complaints.map((item) => {
          if (item.id !== id) return item
          const nextStatus = status || item.status
          const nextOfficer = officer || item.officer
          const nextPriority = priority || item.priority
          const nextSlaHours =
            nextPriority !== item.priority
              ? prev.profile?.sla?.[nextPriority] ?? SLA_HOURS[nextPriority] ?? item.slaHours
              : item.slaHours

          const isDone = nextStatus === 'Resolved' || nextStatus === 'Closed'
          const resolvedAt = isDone ? item.resolvedAt || now : null

          const changes = []
          if (nextStatus !== item.status) changes.push(`Status changed to ${nextStatus}`)
          if (nextOfficer !== item.officer) changes.push(`Reassigned to ${nextOfficer}`)
          if (nextPriority !== item.priority) changes.push(`Priority set to ${nextPriority}`)

          const detailParts = []
          if (changes.length) detailParts.push(changes.join(' · '))
          if (remark && remark.trim()) detailParts.push(remark.trim())

          const historyEntry = {
            at: now,
            label: nextStatus !== item.status ? nextStatus : 'Updated',
            detail: detailParts.join(' — ') || 'Case details updated by desk officer.',
          }

          updatedCase = {
            ...item,
            status: nextStatus,
            officer: nextOfficer,
            priority: nextPriority,
            slaHours: nextSlaHours,
            updatedAt: now,
            resolvedAt,
            history: [...item.history, historyEntry],
          }
          return updatedCase
        })

        let notifications = prev.notifications
        if (updatedCase && status && status === 'Escalated') {
          notifications = [
            {
              id: `ntf-${Date.now()}`,
              complaintId: id,
              title: 'Case escalated for urgent action',
              body: `${updatedCase.id} · ${updatedCase.category} · ${updatedCase.district}`,
              at: now,
              read: false,
            },
            ...prev.notifications,
          ].slice(0, 25)
        }

        return { ...prev, complaints, notifications }
      })

      pushToast(`Case ${id} updated successfully.`, 'success', 'Case Updated')
    },
    [pushToast],
  )

  const addComplaintNote = useCallback(
    (id, text) => {
      const trimmed = String(text || '').trim()
      if (!trimmed) return
      const now = new Date().toISOString()
      const author = data.profile?.name || 'Admin User'

      setData((prev) => ({
        ...prev,
        complaints: prev.complaints.map((item) => {
          if (item.id !== id) return item
          return {
            ...item,
            updatedAt: now,
            notes: [
              ...item.notes,
              {
                id: `note-${Date.now()}`,
                text: trimmed,
                author,
                at: now,
              },
            ],
          }
        }),
      }))
      pushToast(`Internal note added to ${id}.`, 'info', 'Note Saved')
    },
    [data.profile?.name, pushToast],
  )

  const submitFeedbackReply = useCallback(
    (id, replyText) => {
      const trimmed = String(replyText || '').trim()
      if (!trimmed) return
      const now = new Date().toISOString()
      const by = data.profile?.name || 'Admin User'

      setData((prev) => ({
        ...prev,
        complaints: prev.complaints.map((item) => {
          if (item.id !== id || !item.feedback) return item
          return {
            ...item,
            feedback: {
              ...item.feedback,
              reply: {
                text: trimmed,
                at: now,
                by,
              },
            },
          }
        }),
      }))
      pushToast(`Official response recorded for ${id}.`, 'success', 'Reply Published')
    },
    [data.profile?.name, pushToast],
  )

  const recordCitizenFeedback = useCallback(
    (id, rating, comment) => {
      const now = new Date().toISOString()
      setData((prev) => ({
        ...prev,
        complaints: prev.complaints.map((item) => {
          if (item.id !== id) return item
          return {
            ...item,
            feedback: {
              rating: Number(rating),
              comment: String(comment || '').trim() || 'Citizen confirmed resolution via 181 follow-up call.',
              at: now,
              reply: null,
            },
          }
        }),
      }))
      pushToast(`Citizen rating recorded for ${id}.`, 'success', 'Feedback Saved')
    },
    [pushToast],
  )

  const markNotificationRead = useCallback((id) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((item) => (item.id === id ? { ...item, read: true } : item)),
    }))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((item) => ({ ...item, read: true })),
    }))
    pushToast('All desk notifications marked as read.', 'info')
  }, [pushToast])

  const updateProfile = useCallback(
    (partial) => {
      setData((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...partial,
          notifications: partial.notifications
            ? { ...prev.profile.notifications, ...partial.notifications }
            : prev.profile.notifications,
          sla: partial.sla ? { ...prev.profile.sla, ...partial.sla } : prev.profile.sla,
        },
      }))
      pushToast('Settings saved to local storage.', 'success', 'Preferences Updated')
    },
    [pushToast],
  )

  const updatePassword = useCallback(
    (currentPassword, nextPassword) => {
      if (currentPassword !== data.password) {
        return { ok: false, error: 'Current password does not match.' }
      }
      if (String(nextPassword).length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters long.' }
      }
      setData((prev) => ({ ...prev, password: nextPassword }))
      pushToast('Desk login password has been updated.', 'success', 'Password Changed')
      return { ok: true }
    },
    [data.password, pushToast],
  )

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState()
    setData((prev) => ({
      ...fresh,
      lastPage: prev.lastPage || 'dashboard',
    }))
    setSelectedComplaintId(null)
    pushToast('Portal register and settings restored to initial mock dataset.', 'warning', 'Desk Reset')
  }, [pushToast])

  const selectedComplaint = useMemo(
    () => data.complaints.find((item) => item.id === selectedComplaintId) || null,
    [data.complaints, selectedComplaintId],
  )

  const value = useMemo(
    () => ({
      data,
      session,
      citizenSession,
      toasts,
      selectedComplaintId,
      selectedComplaint,
      isCreateOpen,
      complaintFilters,
      setSelectedComplaintId,
      setIsCreateOpen,
      setComplaintFilters,
      pushToast,
      dismissToast,
      login,
      logout,
      citizenLogin,
      citizenLogout,
      setActivePage,
      navigateToComplaints,
      createComplaint,
      updateComplaintStatus,
      addComplaintNote,
      submitFeedbackReply,
      recordCitizenFeedback,
      markNotificationRead,
      markAllNotificationsRead,
      updateProfile,
      updatePassword,
      resetDemoData,
    }),
    [
      data,
      session,
      citizenSession,
      toasts,
      selectedComplaintId,
      selectedComplaint,
      isCreateOpen,
      complaintFilters,
      pushToast,
      dismissToast,
      login,
      logout,
      citizenLogin,
      citizenLogout,
      setActivePage,
      navigateToComplaints,
      createComplaint,
      updateComplaintStatus,
      addComplaintNote,
      submitFeedbackReply,
      recordCitizenFeedback,
      markNotificationRead,
      markAllNotificationsRead,
      updateProfile,
      updatePassword,
      resetDemoData,
    ],
  )

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
}
