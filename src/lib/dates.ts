// Fechas siempre en formato local 'YYYY-MM-DD' (sin horas), para que un registro pertenezca a un día.
export function toISO(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function fromISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(s: string, n: number): string {
  const d = fromISO(s)
  d.setDate(d.getDate() + n)
  return toISO(d)
}

export function today(): string {
  return toISO(new Date())
}

/** Lunes de la semana de esa fecha. */
export function startOfWeek(s: string): string {
  const d = fromISO(s)
  const dow = (d.getDay() + 6) % 7 // lunes = 0
  return addDays(s, -dow)
}

export function monthKey(s: string): string {
  return s.slice(0, 7)
}

export function daysInMonth(month: string): string[] {
  const [y, m] = month.split('-').map(Number)
  const n = new Date(y, m, 0).getDate()
  return Array.from({ length: n }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)
}

export function shiftMonth(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, m - 1 + n, 1)
  return toISO(d).slice(0, 7)
}

export function range(from: string, to: string): string[] {
  const out: string[] = []
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d)
  return out
}

const fmtLong = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' })
const fmtMonth = new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric' })

export function longDate(s: string): string {
  const t = fmtLong.format(fromISO(s))
  return t.charAt(0).toUpperCase() + t.slice(1)
}

export function monthLabel(month: string): string {
  const t = fmtMonth.format(fromISO(`${month}-01`))
  return t.charAt(0).toUpperCase() + t.slice(1)
}

export function greeting(hour = new Date().getHours()): string {
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}
