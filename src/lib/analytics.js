import { STATUS_META } from '../data/constants'
import { endOfDay, startOfDay } from './dates'

const OPEN = new Set(['Pending', 'In Progress', 'Escalated'])
const DONE = new Set(['Resolved', 'Closed'])

export function dueAt(complaint) {
  return new Date(new Date(complaint.createdAt).getTime() + complaint.slaHours * 3600000)
}

export function isWithinSla(complaint, now = new Date()) {
  const due = dueAt(complaint)
  if (DONE.has(complaint.status)) {
    return new Date(complaint.resolvedAt || complaint.updatedAt) <= due
  }
  return now <= due
}

export function slaLabel(complaint, now = new Date()) {
  const due = dueAt(complaint)
  if (DONE.has(complaint.status)) {
    return isWithinSla(complaint, now) ? 'Closed inside the window' : 'Closed after the window'
  }
  const diff = due.getTime() - now.getTime()
  const hours = Math.max(1, Math.round(Math.abs(diff) / 3600000))
  const text = hours < 48 ? `${hours}h` : `${Math.round(hours / 24)}d`
  return diff >= 0 ? `Due in ${text}` : `Window missed by ${text}`
}

export function inWindow(iso, from, to) {
  const time = new Date(iso).getTime()
  return time >= from.getTime() && time <= to.getTime()
}

export function filterByCreated(complaints, from, to) {
  return complaints.filter((item) => inWindow(item.createdAt, from, to))
}

export function serviceLevel(list, now = new Date()) {
  if (!list.length) return null
  const met = list.filter((item) => isWithinSla(item, now)).length
  return Math.round((met / list.length) * 100)
}

export function averageRating(list) {
  const rated = list.filter((item) => item.feedback?.rating)
  const histogram = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: rated.filter((item) => item.feedback.rating === star).length,
  }))
  if (!rated.length) return { average: null, count: 0, histogram }
  const average = rated.reduce((sum, item) => sum + item.feedback.rating, 0) / rated.length
  return { average, count: rated.length, histogram }
}

export function percentDelta(current, previous) {
  if (previous === 0) return current === 0 ? 0 : null
  return Math.round(((current - previous) / previous) * 100)
}

export function cohortStats(complaints, from, to, now = new Date()) {
  const rows = filterByCreated(complaints, from, to)
  const count = (status) => rows.filter((item) => item.status === status).length
  return {
    rows,
    total: rows.length,
    resolved: count('Resolved'),
    pending: count('Pending'),
    progress: count('In Progress'),
    escalated: count('Escalated'),
    closed: count('Closed'),
    sla: serviceLevel(rows, now),
    rating: averageRating(rows),
  }
}

export function countBy(list, getKey) {
  const map = new Map()
  for (const item of list) {
    const key = getKey(item)
    map.set(key, (map.get(key) || 0) + 1)
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
}

export function statusSlices(list) {
  return STATUS_META.map((meta) => ({
    name: meta.name,
    fill: meta.fill,
    value: list.filter((item) => item.status === meta.name).length,
  }))
}

export function deskInsight(list, now = new Date()) {
  if (!list.length) return 'No complaints were registered in this window.'
  const open = list.filter((item) => OPEN.has(item.status))
  if (!open.length) return 'Every complaint in this window has been closed. The queue is clear.'
  const breached = open.filter((item) => !isWithinSla(item, now))
  const top = countBy(open, (item) => item.category)[0]?.name || 'the open queue'
  if (breached.length) {
    const noun = breached.length === 1 ? 'case is' : 'cases are'
    return `${breached.length} open ${noun} outside the service window. The busiest open queue is ${top}.`
  }
  const noun = open.length === 1 ? 'case is' : 'cases are'
  return `${open.length} open ${noun} still inside the service window. The busiest open queue is ${top}.`
}

export function buildBuckets(from, to) {
  const start = startOfDay(from)
  const end = endOfDay(to)
  const days = Math.max(1, Math.ceil((end - start) / 86400000))
  const buckets = []

  if (days <= 45) {
    const cursor = new Date(start)
    while (cursor <= end) {
      const bucketStart = cursor.getTime()
      const label = cursor.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      cursor.setDate(cursor.getDate() + 1)
      buckets.push({ start: bucketStart, end: cursor.getTime(), label })
    }
  } else if (days <= 120) {
    const cursor = new Date(start)
    while (cursor <= end) {
      const bucketStart = cursor.getTime()
      const label = cursor.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      cursor.setDate(cursor.getDate() + 7)
      buckets.push({ start: bucketStart, end: cursor.getTime(), label })
    }
  } else {
    const cursor = new Date(start.getFullYear(), start.getMonth(), 1)
    const endMonth = new Date(end.getFullYear(), end.getMonth(), 1)
    const spansYears = start.getFullYear() !== end.getFullYear()
    while (cursor <= endMonth) {
      const bucketStart = cursor.getTime()
      const label = cursor.toLocaleDateString('en-IN', {
        month: 'short',
        year: spansYears ? '2-digit' : undefined,
      })
      cursor.setMonth(cursor.getMonth() + 1)
      buckets.push({ start: bucketStart, end: cursor.getTime(), label })
    }
  }

  if (buckets.length) buckets[buckets.length - 1].end = Math.max(buckets[buckets.length - 1].end, end.getTime() + 1)
  return buckets
}

export function buildTrend(complaints, from, to) {
  const buckets = buildBuckets(from, to).map((bucket) => ({ ...bucket, received: 0, resolved: 0 }))
  for (const item of complaints) {
    const created = new Date(item.createdAt).getTime()
    const received = buckets.find((bucket) => created >= bucket.start && created < bucket.end)
    if (received) received.received += 1
    if (item.resolvedAt) {
      const resolvedAt = new Date(item.resolvedAt).getTime()
      const resolved = buckets.find((bucket) => resolvedAt >= bucket.start && resolvedAt < bucket.end)
      if (resolved) resolved.resolved += 1
    }
  }
  return buckets.map(({ label, received, resolved }) => ({ label, received, resolved }))
}

export function ratingSeries(complaints, from, to) {
  const buckets = buildBuckets(from, to).map((bucket) => ({ ...bucket, total: 0, count: 0 }))
  for (const item of complaints) {
    if (!item.feedback?.rating) continue
    const time = new Date(item.feedback.at).getTime()
    const bucket = buckets.find((entry) => time >= entry.start && time < entry.end)
    if (!bucket) continue
    bucket.total += item.feedback.rating
    bucket.count += 1
  }
  return buckets.map((bucket) => ({
    label: bucket.label,
    rating: bucket.count ? Number((bucket.total / bucket.count).toFixed(2)) : null,
    count: bucket.count,
  }))
}

export function suggestOfficer(complaints, officers) {
  let best = officers[0]
  let bestCount = Infinity
  for (const name of officers) {
    const count = complaints.filter((item) => item.officer === name && OPEN.has(item.status)).length
    if (count < bestCount) {
      best = name
      bestCount = count
    }
  }
  return best
}

export function hourlyVolume(complaints, hours = 12) {
  const now = new Date()
  now.setMinutes(0, 0, 0)
  const endHour = now.getTime() + 3600000
  return Array.from({ length: hours }, (_, index) => {
    const start = endHour - (hours - index) * 3600000
    const end = start + 3600000
    const count = complaints.filter((item) => {
      const time = new Date(item.createdAt).getTime()
      return time >= start && time < end
    }).length
    const label = new Date(start).toLocaleTimeString('en-IN', { hour: 'numeric' })
    return { label, count }
  })
}

export function isSameDay(iso, date = new Date()) {
  const value = new Date(iso)
  return (
    value.getFullYear() === date.getFullYear() &&
    value.getMonth() === date.getMonth() &&
    value.getDate() === date.getDate()
  )
}

export function districtPerformance(complaints, districts) {
  return districts
    .map((district) => {
      const rows = complaints.filter((item) => item.district === district)
      const done = rows.filter((item) => DONE.has(item.status))
      const hours = done
        .filter((item) => item.resolvedAt)
        .map((item) => (new Date(item.resolvedAt) - new Date(item.createdAt)) / 3600000)
      const within = rows.filter((item) => isWithinSla(item)).length
      return {
        district,
        total: rows.length,
        resolved: done.length,
        open: rows.length - done.length,
        sla: rows.length ? Math.round((within / rows.length) * 100) : 0,
        avg: hours.length ? Math.round(hours.reduce((sum, value) => sum + value, 0) / hours.length) : null,
      }
    })
    .sort((a, b) => b.total - a.total)
}

export function resolutionHours(complaint) {
  if (!complaint.resolvedAt) return null
  return Math.max(1, Math.round((new Date(complaint.resolvedAt) - new Date(complaint.createdAt)) / 3600000))
}
