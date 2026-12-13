import { useMemo, useState } from 'react'
import { parseDateInput, rangeFromPreset, toInputDate } from '../lib/dates'

export const DATE_PRESETS = [
  ['7d', '7 days'],
  ['30d', '30 days'],
  ['90d', '90 days'],
  ['ytd', 'Year to date'],
  ['12m', '12 months'],
  ['all', 'All time'],
]

export function useDateRange(initial = 'ytd') {
  const seed = rangeFromPreset(initial)
  const [preset, setPreset] = useState(initial)
  const [from, setFrom] = useState(() => toInputDate(seed.from))
  const [to, setTo] = useState(() => toInputDate(seed.to))

  function selectPreset(next) {
    const range = rangeFromPreset(next)
    setPreset(next)
    setFrom(toInputDate(range.from))
    setTo(toInputDate(range.to))
  }

  function selectFrom(value) {
    setPreset('custom')
    setFrom(value)
  }

  function selectTo(value) {
    setPreset('custom')
    setTo(value)
  }

  const range = useMemo(() => {
    const start = parseDateInput(from)
    const end = parseDateInput(to, true)
    return {
      from: start,
      to: end,
      invalid: !start || !end || start > end,
      preset,
    }
  }, [from, to, preset])

  return { preset, from, to, selectPreset, selectFrom, selectTo, range }
}
