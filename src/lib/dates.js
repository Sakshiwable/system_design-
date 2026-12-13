export function startOfDay(date) {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next
}

export function endOfDay(date) {
  const next = new Date(date)
  next.setHours(23, 59, 59, 999)
  return next
}

export function toInputDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseDateInput(value, end = false) {
  if (!value) return null
  const [year, month, day] = value.split('-').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day, end ? 23 : 0, end ? 59 : 0, end ? 59 : 0, end ? 999 : 0)
}

export function rangeFromPreset(preset, now = new Date()) {
  const to = endOfDay(now)
  const from = startOfDay(now)

  if (preset === '7d') from.setDate(from.getDate() - 6)
  else if (preset === '30d') from.setDate(from.getDate() - 29)
  else if (preset === '90d') from.setDate(from.getDate() - 89)
  else if (preset === '12m') {
    from.setMonth(from.getMonth() - 11)
    from.setDate(1)
  } else if (preset === 'ytd') {
    from.setMonth(0)
    from.setDate(1)
  } else if (preset === 'all') {
    from.setFullYear(from.getFullYear() - 3)
    from.setMonth(0)
    from.setDate(1)
  }

  return { from, to }
}

export function shiftRange(from, to) {
  const span = to.getTime() - from.getTime()
  const prevTo = new Date(from.getTime() - 1)
  const prevFrom = new Date(prevTo.getTime() - span)
  return { from: prevFrom, to: prevTo }
}

export function todayInput() {
  return toInputDate(new Date())
}
