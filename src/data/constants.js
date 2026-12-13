import {
  Bubbles,
  Bus,
  Construction,
  Droplets,
  HeartPulse,
  Lightbulb,
  Trees,
  Trash,
  WavesHorizontal,
  Zap,
} from 'lucide-react'

export const DATA_KEY = 'portal181-data-v1'
export const SESSION_KEY = 'portal181-session-v1'
export const DEFAULT_PASSWORD = 'Portal@181'
export const DEFAULT_EMAIL = 'admin.user@181.maharashtra.gov.in'

export const SLA_HOURS = {
  Critical: 24,
  High: 48,
  Medium: 72,
  Low: 120,
}

export const PRIORITIES = ['Critical', 'High', 'Medium', 'Low']
export const STATUSES = ['Pending', 'In Progress', 'Escalated', 'Resolved', 'Closed']
export const CHANNELS = ['181 Helpline', 'Web Portal', 'Mobile App', 'Walk-in Centre']
export const LANGUAGES = ['English', 'Marathi']

export const OFFICERS = [
  'Anjali Deshmukh',
  'Vikram Kulkarni',
  'Sneha Joshi',
  'Rahul More',
  'Meera Naik',
  'Imtiyaz Shaikh',
]

export const CATEGORIES = [
  'Water Supply',
  'Electricity',
  'Roads & Potholes',
  'Sanitation',
  'Street Lighting',
  'Solid Waste',
  'Drainage',
  'Public Transport',
  'Health Services',
  'Parks & Gardens',
]

export const CATEGORY_ICONS = {
  'Water Supply': Droplets,
  Electricity: Zap,
  'Roads & Potholes': Construction,
  Sanitation: Bubbles,
  'Street Lighting': Lightbulb,
  'Solid Waste': Trash,
  Drainage: WavesHorizontal,
  'Public Transport': Bus,
  'Health Services': HeartPulse,
  'Parks & Gardens': Trees,
}

export const WARDS = {
  Pune: ['Kothrud', 'Shivajinagar', 'Hadapsar', 'Aundh', 'Bibwewadi', 'Warje', 'Deccan', 'Kalyani Nagar'],
  Mumbai: ['Andheri West', 'Kurla', 'Byculla', 'Dadar', 'Borivali', 'Govandi', 'Chembur', 'Mulund West'],
  Nagpur: ['Dharampeth', 'Sitabuldi', 'Sadar', 'Manish Nagar', 'Civil Lines'],
  Nashik: ['Gangapur', 'Panchavati', 'College Road', 'Satpur'],
  Thane: ['Ghodbunder', 'Kalyan East', 'Vartak Nagar', 'Naupada'],
  Kolhapur: ['Rajarampuri', 'Shahupuri', 'Tarabai Park', 'Rankala'],
  Sambhajinagar: ['Cidco', 'Gulmandi', 'Osmanpura', 'Samarth Nagar'],
  Solapur: ['Hotgi Road', 'Civil Lines', 'Saat Rasta'],
  Amravati: ['Camp', 'Rajapeth', 'Sai Nagar'],
  Nanded: ['Vazirabad', 'Itwara', 'Taroda'],
}

export const DISTRICTS = Object.keys(WARDS)

export const STATUS_META = [
  { name: 'Pending', fill: '#d97706', badge: 'bg-amber-50 text-amber-800 ring-amber-200', dot: 'bg-amber-500' },
  { name: 'In Progress', fill: '#7c3aed', badge: 'bg-violet-50 text-violet-800 ring-violet-200', dot: 'bg-violet-500' },
  { name: 'Escalated', fill: '#e11d48', badge: 'bg-rose-50 text-rose-700 ring-rose-200', dot: 'bg-rose-500' },
  { name: 'Resolved', fill: '#059669', badge: 'bg-emerald-50 text-emerald-800 ring-emerald-200', dot: 'bg-emerald-500' },
  { name: 'Closed', fill: '#64748b', badge: 'bg-slate-100 text-slate-600 ring-slate-200', dot: 'bg-slate-400' },
]

export const PRIORITY_META = {
  Critical: 'bg-rose-50 text-rose-700 ring-rose-200',
  High: 'bg-orange-50 text-orange-700 ring-orange-200',
  Medium: 'bg-blue-50 text-blue-700 ring-blue-200',
  Low: 'bg-slate-100 text-slate-600 ring-slate-200',
}

export function defaultProfile() {
  return {
    name: 'Admin User',
    email: DEFAULT_EMAIL,
    phone: '020 2550 0181',
    designation: 'Grievance Redressal Officer',
    department: 'Directorate of Information Technology',
    office: 'Mantralaya, Mumbai',
    language: 'English',
    notifications: {
      email: true,
      sms: true,
      escalation: true,
      digest: false,
    },
    sla: { ...SLA_HOURS },
  }
}

export function statusMeta(status) {
  return STATUS_META.find((item) => item.name === status) || STATUS_META[4]
}
