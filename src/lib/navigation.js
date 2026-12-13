import {
  Activity,
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  MessageSquareHeart,
  Settings,
} from 'lucide-react'

export const NAV = [
  {
    group: 'Desk',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'complaints', label: 'Complaints', icon: ClipboardList },
      { id: 'live', label: 'Live Monitoring', icon: Activity },
    ],
  },
  {
    group: 'Insight',
    items: [
      { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
      { id: 'feedback', label: 'Feedback', icon: MessageSquareHeart },
    ],
  },
  {
    group: 'System',
    items: [
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
]

export const PAGE_META = {
  dashboard: {
    title: 'Dashboard',
    description: 'Registration, closure and service performance for the selected window.',
  },
  complaints: {
    title: 'Complaints',
    description: 'Search the register, open a case file and move it through redressal.',
  },
  live: {
    title: 'Live Monitoring',
    description: 'A duty-desk view of open cases, missed windows and incoming activity.',
  },
  reports: {
    title: 'Reports & Analytics',
    description: 'Volume, closure and district performance for any date window.',
  },
  feedback: {
    title: 'Feedback',
    description: 'Ratings and written reviews left after a case is closed.',
  },
  settings: {
    title: 'Settings',
    description: 'Officer profile, alerts, service windows and desk security.',
  },
}
