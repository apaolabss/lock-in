import { addDays, range, today as todayISO } from './dates'
import type { HabitLog } from './types'

/** Un día es "consistente" cuando cumples al menos el 60 % de tus hábitos (5 de 8). */
export function consistentThreshold(habitCount: number): number {
  return Math.max(1, Math.ceil(habitCount * 0.6))
}

export function doneCountByDate(logs: Iterable<HabitLog>, habitIds: Set<string>): Map<string, number> {
  const m = new Map<string, number>()
  for (const l of logs) {
    if (!l.done || !habitIds.has(l.habit_id)) continue
    m.set(l.date, (m.get(l.date) ?? 0) + 1)
  }
  return m
}

/**
 * Racha de días consistentes, sin culpa:
 * - Hoy no rompe la racha mientras el día sigue en curso.
 * - Un día fallado cada 7 días se perdona (comodín), siempre que el día anterior sí haya sido consistente.
 */
export function currentStreak(counts: Map<string, number>, habitCount: number, today = todayISO()): number {
  const need = consistentThreshold(habitCount)
  const ok = (d: string) => (counts.get(d) ?? 0) >= need
  let d = ok(today) ? today : addDays(today, -1)
  let streak = 0
  let lastForgiven = -Infinity
  for (let i = 0; i < 3000; i++, d = addDays(d, -1)) {
    if (ok(d)) {
      streak++
      continue
    }
    const canForgive = streak > 0 && i - lastForgiven >= 7 && ok(addDays(d, -1))
    if (!canForgive) break
    lastForgiven = i
  }
  return streak
}

export function totalConsistentDays(counts: Map<string, number>, habitCount: number): number {
  const need = consistentThreshold(habitCount)
  let n = 0
  for (const c of counts.values()) if (c >= need) n++
  return n
}

/** Porcentaje de cumplimiento (0–100) en un rango de fechas. */
export function completionRate(
  logs: Iterable<HabitLog>,
  habitIds: string[],
  from: string,
  to: string,
): number {
  const days = range(from, to)
  if (!days.length || !habitIds.length) return 0
  const ids = new Set(habitIds)
  const daySet = new Set(days)
  let done = 0
  for (const l of logs) if (l.done && ids.has(l.habit_id) && daySet.has(l.date)) done++
  return Math.round((done / (days.length * habitIds.length)) * 100)
}

export const STAGES = [
  { name: 'The Seed', min: 0, text: 'Un terreno pequeño, una semilla y tus primeros brotes.' },
  { name: 'The Garden', min: 7, text: 'Cultivos, macetas y tus primeras flores.' },
  { name: 'The Workshop', min: 21, text: 'Tu mesa de trabajo y herramientas para crear arreglos.' },
  { name: 'The Flower Shop', min: 45, text: 'Abre tu florería: mostrador, ventanas y letrero.' },
  { name: 'Blooming Business', min: 90, text: 'Tu florería crece: más flores, decoración y espacios.' },
] as const

export function stageFor(consistentDays: number) {
  let index = 0
  STAGES.forEach((s, i) => {
    if (consistentDays >= s.min) index = i
  })
  const next = STAGES[index + 1] ?? null
  const base = STAGES[index].min
  const progress = next ? (consistentDays - base) / (next.min - base) : 1
  return { index, stage: STAGES[index], next, progress, daysInStage: consistentDays - base }
}
