import {
  CATEGORIES,
  CHANNELS,
  DEFAULT_PASSWORD,
  OFFICERS,
  SLA_HOURS,
  WARDS,
  defaultProfile,
} from './constants'

const COUNT = 108

const CITIZENS = [
  ['Aarav Deshmukh', 'Pune', 'Kothrud'],
  ['Ananya Kulkarni', 'Pune', 'Shivajinagar'],
  ['Ramesh Patil', 'Pune', 'Hadapsar'],
  ['Priya Sharma', 'Mumbai', 'Andheri West'],
  ['Imran Shaikh', 'Mumbai', 'Kurla'],
  ['Snehal Joshi', 'Nagpur', 'Dharampeth'],
  ['Vikrant More', 'Nashik', 'Gangapur'],
  ['Meera Iyer', 'Thane', 'Ghodbunder'],
  ['Kabir Khan', 'Sambhajinagar', 'Cidco'],
  ['Lakshmi Nair', 'Kolhapur', 'Rajarampuri'],
  ['Harish Chandra', 'Solapur', 'Hotgi Road'],
  ['Fatima Qureshi', 'Mumbai', 'Byculla'],
  ['Ganesh Pawar', 'Pune', 'Bibwewadi'],
  ['Neha Bhosale', 'Nashik', 'Panchavati'],
  ['Suresh Yadav', 'Nagpur', 'Sitabuldi'],
  ['Pooja Reddy', 'Thane', 'Kalyan East'],
  ['Aditya Chavan', 'Kolhapur', 'Shahupuri'],
  ['Kavita Singh', 'Amravati', 'Camp'],
  ['Rohit Jadhav', 'Nanded', 'Vazirabad'],
  ['Divya Menon', 'Mumbai', 'Dadar'],
  ['Sanjay Gupta', 'Pune', 'Aundh'],
  ['Aisha Khan', 'Sambhajinagar', 'Gulmandi'],
  ['Nitin Kamble', 'Solapur', 'Civil Lines'],
  ['Shreya Patel', 'Mumbai', 'Mulund West'],
  ['Mahesh Kale', 'Nagpur', 'Sadar'],
  ['Ritu Agarwal', 'Mumbai', 'Borivali'],
  ['Prakash Shinde', 'Pune', 'Warje'],
  ['Anita Desai', 'Nashik', 'College Road'],
  ['Yusuf Ansari', 'Mumbai', 'Govandi'],
  ['Tejaswini Pawar', 'Kolhapur', 'Tarabai Park'],
  ['Deepak Verma', 'Amravati', 'Rajapeth'],
  ['Swati Kulkarni', 'Pune', 'Deccan'],
  ['Arjun Nair', 'Thane', 'Vartak Nagar'],
  ['Bhavna Joshi', 'Nagpur', 'Manish Nagar'],
  ['Salman Pathan', 'Nanded', 'Itwara'],
  ['Komal Raut', 'Nashik', 'Satpur'],
  ['Harshad Mehta', 'Mumbai', 'Chembur'],
  ['Pallavi Deshpande', 'Pune', 'Kalyani Nagar'],
  ['Omkar Salunkhe', 'Kolhapur', 'Rankala'],
  ['Farhan Siddiqui', 'Sambhajinagar', 'Osmanpura'],
  ['Lata Bhosale', 'Solapur', 'Saat Rasta'],
  ['Naveen Rao', 'Amravati', 'Sai Nagar'],
  ['Zoya Shaikh', 'Nanded', 'Taroda'],
  ['Siddharth Joshi', 'Pune', 'Shivajinagar'],
  ['Amrita Kulkarni', 'Mumbai', 'Dadar'],
  ['Vishal Pawar', 'Nagpur', 'Civil Lines'],
  ['Rekha More', 'Thane', 'Naupada'],
  ['Irfan Qureshi', 'Sambhajinagar', 'Samarth Nagar'],
]

const SUBJECTS = {
  'Water Supply': [
    'No municipal water for three days',
    'Dirty water from the kitchen tap',
    'Pipeline burst near the chowk',
    'Water tanker missed the scheduled round',
    'Very low pressure through the morning',
  ],
  Electricity: [
    'Repeated power cuts after sunset',
    'Sparking transformer beside the lane',
    'Street feeder tripping every evening',
    'Inflated bill after the meter change',
    'Hanging live wire outside the school',
  ],
  'Roads & Potholes': [
    'Deep potholes on the market road',
    'Road dug up and left unfinished',
    'Unmarked speed breaker near the school',
    'Broken footpath outside the bus stop',
    'Road holds water after a short shower',
  ],
  Sanitation: [
    'Public toilet locked since last week',
    'Open drain smell behind the market',
    'Sewage entering the housing compound',
    'Ward cleaning round has stopped',
    'Community toilet has no water',
  ],
  'Street Lighting': [
    'Entire lane is dark after 7 pm',
    'LED poles flicker near the school',
    'New streetlights have never come on',
    'Broken pole leaning over the road',
    'Garden path lights are out',
  ],
  'Solid Waste': [
    'Garbage not lifted for four days',
    'Community bin is overflowing',
    'Waste dumped on the vacant plot',
    'Door-to-door pickup missed this week',
    'Wet waste left beside the chowk',
  ],
  Drainage: [
    'Storm drain blocked before the rains',
    'Manhole cover missing at the junction',
    'Drain water entering ground-floor homes',
    'Chamber collapsed on the service road',
    'Nullah not cleared before monsoon',
  ],
  'Public Transport': [
    'Bus stop shelter is damaged',
    'Route bus skips the evening stop',
    'No bus available after 8 pm',
    'Depot ticket machine is not working',
    'Rash driving reported on the depot bus',
  ],
  'Health Services': [
    'Primary health centre closed at posted hours',
    'Basic medicines out of stock',
    'No token system at the urban clinic',
    'Ambulance delayed for a referred patient',
    'Waiting area at the clinic is unclean',
  ],
  'Parks & Gardens': [
    'Play equipment broken in the garden',
    'Park gate left unattended after dark',
    'Overgrown bushes block the walkway',
    'No drinking water in the municipal garden',
    'Children’s play area needs urgent repair',
  ],
}

const ENDINGS = [
  'The citizen asked for a ward visit and a closure call on the registered mobile number.',
  'Neighbours have reported the same trouble since the start of the week.',
  'The complainant is available at the address after 10 am.',
  'The nearest landmark given on the call is the municipal bus stop.',
  'An elderly resident in the household is directly affected.',
  'The citizen requested a written closure once the field work is done.',
]

const COMMENTS = {
  5: [
    'The officer called back within the promised time and the problem was attended the same day.',
    'Clear updates on 181 and a proper closure. This is how a civic desk should work.',
    'The ward team arrived, finished the work, and confirmed it with me before closing the case.',
  ],
  4: [
    'The issue was resolved, though the visit came a little later than the first commitment.',
    'Helpful staff and a clean closure. A faster first response would make it excellent.',
    'Work is done and the lane is usable again. Thank you to the 181 desk.',
  ],
  3: [
    'The complaint was closed, but I had to call twice to get the field visit.',
    'Partial relief so far. The main fault is fixed, the surrounding mess is still there.',
    'The officer was polite. The resolution took longer than the service window.',
  ],
  2: [
    'Someone marked the case resolved before the spot was actually repaired.',
    'I received a call, then no visit. The same complaint is still visible outside.',
    'Too many transfers between desks. The citizen should not have to retell the story.',
  ],
  1: [
    'No field visit and the case was closed without speaking to me.',
    'The helpline number kept circulating the complaint. Nothing changed on the ground.',
    'This has been pending in spirit even after the portal shows a closure.',
  ],
}

const REPLIES = [
  'Thank you for the review. The ward team has closed the work order and will watch the spot this week.',
  'We have shared your note with the field officer. Please call 181 if the fault returns.',
  'The closure was confirmed after the inspection report. We regret the delay in the first visit.',
  'Your feedback is on the case file. A senior officer will sample this ward during the next round.',
]

const NOTES = [
  'Ward inspector visited the spot and logged a field remark.',
  'Material requisition sent to the department store.',
  'Citizen called again; the same landmark was confirmed.',
  'Joint visit with the line department proposed for the next working day.',
]

const MONSOON = ['Water Supply', 'Sanitation', 'Drainage', 'Roads & Potholes']

function mulberry32(seed) {
  let value = seed
  return function rand() {
    value |= 0
    value = (value + 0x6d2b79f5) | 0
    let t = Math.imul(value ^ (value >>> 15), 1 | value)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick(rand, list) {
  return list[Math.floor(rand() * list.length)]
}

function phoneFor(index) {
  const prefixes = ['98', '99', '97', '96', '90', '91', '93', '94', '88', '70']
  const prefix = prefixes[index % prefixes.length]
  const rest = String(10000000 + ((index * 7919) % 90000000)).padStart(8, '0')
  return `+91 ${prefix}${rest.slice(0, 3)} ${rest.slice(3)}`
}

function pickStatus(dayOffset, rand) {
  const roll = rand()
  if (dayOffset > 45) {
    if (roll < 0.78) return 'Resolved'
    if (roll < 0.9) return 'Closed'
    return 'Escalated'
  }
  if (dayOffset > 14) {
    if (roll < 0.55) return 'Resolved'
    if (roll < 0.74) return 'In Progress'
    if (roll < 0.9) return 'Pending'
    return 'Escalated'
  }
  if (roll < 0.42) return 'Pending'
  if (roll < 0.72) return 'In Progress'
  if (roll < 0.86) return 'Resolved'
  return 'Escalated'
}

function historyDetail(status) {
  if (status === 'Resolved') return 'Closure recorded after the field action.'
  if (status === 'Closed') return 'Closed after the citizen confirmed the work.'
  if (status === 'Escalated') return 'Moved to a senior officer because the service window is at risk.'
  if (status === 'In Progress') return 'Ward officer accepted the case.'
  return `Status set to ${status}.`
}

function buildComplaints() {
  const rand = mulberry32(1812026)
  const yearStart = new Date(new Date().getFullYear(), 0, 1)
  const spanDays = Math.max(60, Math.floor((Date.now() - yearStart.getTime()) / 86400000))
  const complaints = []

  for (let index = 0; index < COUNT; index += 1) {
    const [citizen, district, ward] = CITIZENS[index % CITIZENS.length]
    const id = `181-${23200 + index}`
    let created
    let dayOffset = 20

    if (index >= COUNT - 8) {
      const hoursAgo = (COUNT - 1 - index) * 4 + Math.floor(rand() * 3)
      created = new Date(Date.now() - hoursAgo * 3600000)
      dayOffset = hoursAgo / 24
    } else {
      const recency = index / (COUNT - 8)
      const pos = Math.min(0.98, Math.max(0.02, recency + (rand() - 0.5) * 0.12))
      dayOffset = Math.floor((1 - pos) * (spanDays - 3)) + 3
      created = new Date()
      created.setDate(created.getDate() - dayOffset)
      created.setHours(8 + Math.floor(rand() * 11), Math.floor(rand() * 60), 0, 0)
    }

    if (index === COUNT - 4) {
      created = new Date(Date.now() - 52 * 3600000)
      dayOffset = 52 / 24
    }

    const month = created.getMonth()
    const category =
      month >= 5 && month <= 8 && rand() < 0.5 ? pick(rand, MONSOON) : pick(rand, CATEGORIES)
    const subject = pick(rand, SUBJECTS[category])
    let priority = pick(rand, ['Low', 'Medium', 'Medium', 'High', 'Critical'])
    let status = pickStatus(dayOffset, rand)

    if (index >= COUNT - 8) {
      status = index % 2 === 0 ? 'In Progress' : 'Pending'
      priority = 'High'
    }
    if (index === COUNT - 4) {
      status = 'Escalated'
      priority = 'Critical'
    }

    const slaHours = SLA_HOURS[priority]
    const channel = pick(rand, CHANNELS)
    const officer = OFFICERS[(index + Math.floor(rand() * 2)) % OFFICERS.length]
    let resolvedAt = null

    if (status === 'Resolved' || status === 'Closed') {
      const late = rand() < 0.16
      const factor = late ? 1.1 + rand() * 0.9 : 0.2 + rand() * 0.65
      let done = new Date(created.getTime() + slaHours * 3600000 * factor)
      const now = new Date()
      if (done > now) done = new Date(now.getTime() - 30 * 60000)
      if (done < created) done = new Date(created.getTime() + 60 * 60000)
      resolvedAt = done.toISOString()
    }

    const touched = new Date(
      Math.min(Date.now(), created.getTime() + (2 + rand() * 20) * 3600000),
    )
    const updatedAt = resolvedAt || touched.toISOString()
    const createdAt = created.toISOString()
    const history = [
      { at: createdAt, label: 'Registered', detail: `Received through ${channel}.` },
    ]
    if (status !== 'Pending') {
      history.push({ at: updatedAt, label: status, detail: historyDetail(status) })
    }

    let feedback = null
    if ((status === 'Resolved' || status === 'Closed') && rand() < 0.8) {
      const roll = rand()
      const rating = roll < 0.4 ? 5 : roll < 0.72 ? 4 : roll < 0.86 ? 3 : roll < 0.94 ? 2 : 1
      let atDate = new Date(new Date(resolvedAt).getTime() + (2 + rand() * 30) * 3600000)
      if (atDate > new Date()) atDate = new Date()
      const reply =
        rand() < 0.34
          ? {
              text: pick(rand, REPLIES),
              at: new Date(Math.min(Date.now(), atDate.getTime() + 5 * 3600000)).toISOString(),
              by: officer,
            }
          : null
      feedback = {
        rating,
        comment: pick(rand, COMMENTS[rating]),
        at: atDate.toISOString(),
        reply,
      }
    }

    const notes =
      rand() < 0.22
        ? [{ id: `note-${id}`, text: pick(rand, NOTES), author: officer, at: updatedAt }]
        : []

    if (!WARDS[district]?.includes(ward)) {
      throw new Error(`Unknown ward ${ward} in ${district}`)
    }

    complaints.push({
      id,
      citizen,
      phone: phoneFor(index),
      district,
      ward,
      category,
      priority,
      status,
      subject,
      description: `${subject} in ${ward}, ${district}. ${pick(rand, ENDINGS)}`,
      channel,
      officer,
      createdAt,
      updatedAt,
      resolvedAt,
      slaHours,
      history,
      notes,
      feedback,
    })
  }

  return complaints
}

function buildNotifications(complaints) {
  return [...complaints]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6)
    .map((item, index) => ({
      id: `ntf-seed-${item.id}`,
      complaintId: item.id,
      title: item.status === 'Escalated' ? 'Escalation on the desk' : 'Recent registration',
      body: `${item.citizen} · ${item.category} · ${item.district}`,
      at: item.updatedAt,
      read: index > 2,
    }))
}

export function createInitialState() {
  const complaints = buildComplaints()
  return {
    version: 1,
    lastPage: 'dashboard',
    password: DEFAULT_PASSWORD,
    profile: defaultProfile(),
    complaints,
    notifications: buildNotifications(complaints),
  }
}
