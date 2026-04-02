type TransactionDateISO = string

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

/**
 * Supports two input formats:
 * - Absolute ISO string (e.g. "2022-05-26T12:47:00.000Z" or without Z)
 * - REL:<offsetDays>T<HH:mm:ss> (e.g. "REL:-1T12:30:00") interpreted relative to `now`
 */
export function parseWalletDate(dateISO: TransactionDateISO, now: Date = new Date()): Date {
  if (dateISO.startsWith('REL:')) {
    const raw = dateISO.slice('REL:'.length)
    const [offsetPart, timePart] = raw.split('T')

    const offsetDays = Number(offsetPart)
    const base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0)
    base.setDate(base.getDate() + offsetDays)

    if (timePart) {
      const [hhStr, mmStr] = timePart.split(':')
      const hh = Number(hhStr)
      const mm = Number(mmStr ?? '0')
      const ss = timePart.includes(':') ? Number(timePart.split(':')[2] ?? '0') : 0
      base.setHours(hh, mm, ss, 0)
    }

    return base
  }

  const parsed = new Date(dateISO)
  // Fallback: preserve "invalid" semantics but avoid throwing.
  return Number.isNaN(parsed.getTime()) ? new Date(now) : parsed
}

function formatMonthDayYear(date: Date) {
  const m = date.getMonth() + 1
  const d = date.getDate()
  const yy = date.getFullYear() % 100
  return `${m}/${d}/${pad2(yy)}`
}

function diffInDays(referenceNow: Date, date: Date) {
  const ref = new Date(referenceNow.getFullYear(), referenceNow.getMonth(), referenceNow.getDate(), 0, 0, 0, 0)
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0)
  return Math.round((target.getTime() - ref.getTime()) / (24 * 60 * 60 * 1000))
}

/**
 * Date label rules:
 * - If within the last 7 days inclusive:
 *   - Today => "Today"
 *   - Yesterday => "Yesterday"
 *   - Otherwise => weekday name
 * - Otherwise => "M/d/yy"
 */
export function formatDateLabel(date: Date, now: Date = new Date()): string {
  const diff = diffInDays(now, date) // negative => in the past
  if (diff >= -7 && diff <= 0) {
    if (diff === 0) return 'Today'
    if (diff === -1) return 'Yesterday'
    return DAY_NAMES[date.getDay()]
  }
  return formatMonthDayYear(date)
}

export function formatDateTimeDetail(date: Date): string {
  // Screenshot style: "5/26/22, 12:47"
  const datePart = formatMonthDayYear(date)
  const hh = date.getHours()
  const mm = date.getMinutes()
  return `${datePart}, ${hh}:${pad2(mm)}`
}

export function formatPendingSubtitle(status: string, description: string) {
  if (status === 'Pending') return `Pending – ${description}`
  return description
}

export function formatAuthorizedLine(authorizedBy: string | undefined, dateLabel: string) {
  if (authorizedBy) return `${authorizedBy} – ${dateLabel}`
  return dateLabel
}

