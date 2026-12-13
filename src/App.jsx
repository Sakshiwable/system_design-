import { AlertTriangle, RotateCcw } from 'lucide-react'
import { Component, useState } from 'react'
import { ComplaintDetailDrawer } from './components/complaints/ComplaintDetailDrawer'
import { CreateComplaintModal } from './components/complaints/CreateComplaintModal'
import { AppShell } from './components/layout/AppShell'
import { CitizenShell } from './components/layout/CitizenShell'
import { ToastContainer } from './components/ui/ToastContainer'
import { PortalProvider } from './context/PortalProvider'
import { usePortal } from './context/portalContext'
import { DATA_KEY, SESSION_KEY } from './data/constants'
import { CitizenFeedbackPage } from './pages/CitizenFeedbackPage'
import { CitizenRegisterComplaintPage } from './pages/CitizenRegisterComplaintPage'
import { CitizenTrackComplaintPage } from './pages/CitizenTrackComplaintPage'
import { ComplaintsPage } from './pages/ComplaintsPage'
import { DashboardPage } from './pages/DashboardPage'
import { FeedbackPage } from './pages/FeedbackPage'
import { LiveMonitoringPage } from './pages/LiveMonitoringPage'
import { LoginPage } from './pages/LoginPage'
import { ReportsAnalyticsPage } from './pages/ReportsAnalyticsPage'
import { SettingsPage } from './pages/SettingsPage'

class PortalErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  handleRecover = () => {
    localStorage.removeItem(DATA_KEY)
    localStorage.removeItem(SESSION_KEY)
    window.location.reload()
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas p-6 font-sans text-slate-900">
          <div className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-7 shadow-xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-lg font-extrabold text-slate-900">
              Portal encountered a runtime error
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {this.state.error.message || 'An unexpected error occurred while rendering the 181 desk.'}
            </p>
            <button
              type="button"
              onClick={this.handleRecover}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-royal-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-royal-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Fresh Desk &amp; Reload
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

function CitizenRouter() {
  const [activePage, setActivePage] = useState('register')

  return (
    <CitizenShell activePage={activePage} setActivePage={setActivePage}>
      {activePage === 'register' && (
        <CitizenRegisterComplaintPage onSuccess={() => setActivePage('track')} />
      )}
      {activePage === 'track' && <CitizenTrackComplaintPage />}
      {activePage === 'feedback' && <CitizenFeedbackPage />}
    </CitizenShell>
  )
}

function PortalRouter() {
  const { session, citizenSession, data } = usePortal()

  if (!session && !citizenSession) {
    return <LoginPage />
  }

  if (citizenSession) {
    return <CitizenRouter />
  }

  const activePage = data.lastPage || 'dashboard'

  return (
    <AppShell>
      {activePage === 'dashboard' && <DashboardPage />}
      {activePage === 'complaints' && <ComplaintsPage />}
      {activePage === 'live' && <LiveMonitoringPage />}
      {activePage === 'reports' && <ReportsAnalyticsPage />}
      {activePage === 'feedback' && <FeedbackPage />}
      {activePage === 'settings' && <SettingsPage />}

      <CreateComplaintModal />
      <ComplaintDetailDrawer />
    </AppShell>
  )
}

export default function App() {
  return (
    <PortalErrorBoundary>
      <PortalProvider>
        <PortalRouter />
        <ToastContainer />
      </PortalProvider>
    </PortalErrorBoundary>
  )
}
