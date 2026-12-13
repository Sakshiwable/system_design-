import { DATA_KEY, DEFAULT_PASSWORD, SESSION_KEY, defaultProfile } from './constants'
import { createInitialState } from './seed'

export function readSession() {
  const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

export function writeSession(session) {
  const raw = JSON.stringify(session)
  if (session.remember) {
    localStorage.setItem(SESSION_KEY, raw)
    sessionStorage.removeItem(SESSION_KEY)
    return
  }
  sessionStorage.setItem(SESSION_KEY, raw)
  localStorage.removeItem(SESSION_KEY)
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(SESSION_KEY)
}

export function saveData(state) {
  localStorage.setItem(DATA_KEY, JSON.stringify(state))
}

export function loadData() {
  const raw = localStorage.getItem(DATA_KEY)
  if (!raw) return { state: createInitialState(), error: null }
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.complaints) || !parsed.profile) {
      return {
        state: createInitialState(),
        error: 'Saved portal data was out of date, so the desk was restored.',
      }
    }
    const profile = defaultProfile()
    return {
      state: {
        version: 1,
        lastPage: parsed.lastPage || 'dashboard',
        password: typeof parsed.password === 'string' && parsed.password ? parsed.password : DEFAULT_PASSWORD,
        profile: {
          ...profile,
          ...parsed.profile,
          notifications: { ...profile.notifications, ...parsed.profile.notifications },
          sla: { ...profile.sla, ...parsed.profile.sla },
        },
        complaints: parsed.complaints,
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      },
      error: null,
    }
  } catch {
    return {
      state: createInitialState(),
      error: 'Saved portal data could not be read, so the desk was restored.',
    }
  }
}
