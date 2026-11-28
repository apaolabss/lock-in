import { describe, expect, it } from 'vitest'
import { addDays } from '../src/lib/dates'
import { completionRate, consistentThreshold, currentStreak, doneCountByDate, stageFor, totalConsistentDays } from '../src/lib/stats'
import type { HabitLog } from '../src/lib/types'

const T = '2026-12-20'
const counts = (days: Record<string, number>) => new Map(Object.entries(days))
const back = (n: number) => addDays(T, -n)

describe('día consistente', () => {
  it('5 de 8', () => expect(consistentThreshold(8)).toBe(5))
})

describe('racha', () => {
  it('hoy incompleto no rompe la racha', () => {
    expect(currentStreak(counts({ [back(1)]: 5, [back(2)]: 8 }), 8, T)).toBe(2)
  })
  it('cuenta hoy si ya es consistente', () => {
    expect(currentStreak(counts({ [T]: 6, [back(1)]: 5 }), 8, T)).toBe(2)
  })
  it('perdona un día fallado por semana', () => {
    expect(currentStreak(counts({ [back(1)]: 5, [back(2)]: 0, [back(3)]: 5, [back(4)]: 5 }), 8, T)).toBe(3)
  })
  it('dos días fallados seguidos sí la cortan', () => {
    expect(currentStreak(counts({ [back(1)]: 5, [back(2)]: 0, [back(3)]: 0, [back(4)]: 5 }), 8, T)).toBe(1)
  })
  it('no perdona dos fallos dentro de la misma semana', () => {
    const c = counts({ [back(1)]: 5, [back(2)]: 0, [back(3)]: 5, [back(4)]: 0, [back(5)]: 5 })
    expect(currentStreak(c, 8, T)).toBe(2)
  })
  it('sin registros es 0', () => expect(currentStreak(new Map(), 8, T)).toBe(0))
})

describe('conteos', () => {
  const logs: HabitLog[] = [
    { habit_id: 'a', date: T, done: true, value: null, note: null },
    { habit_id: 'b', date: T, done: false, value: 3, note: null },
    { habit_id: 'x', date: T, done: true, value: null, note: null }, // hábito archivado: no cuenta
  ]
  it('solo cuenta hábitos activos y marcados', () => {
    expect(doneCountByDate(logs, new Set(['a', 'b'])).get(T)).toBe(1)
  })
  it('porcentaje', () => {
    expect(completionRate(logs, ['a', 'b'], T, T)).toBe(50)
  })
  it('días consistentes acumulados', () => {
    expect(totalConsistentDays(counts({ a: 5, b: 4, c: 8 }), 8)).toBe(2)
  })
})

describe('etapas de la florería', () => {
  it('empieza en la semilla', () => expect(stageFor(0).stage.name).toBe('The Seed'))
  it('7 días → jardín', () => expect(stageFor(7).index).toBe(1))
  it('progreso hacia la siguiente', () => expect(stageFor(14).progress).toBeCloseTo(0.5))
  it('última etapa', () => {
    const s = stageFor(120)
    expect(s.index).toBe(4)
    expect(s.next).toBeNull()
  })
})
