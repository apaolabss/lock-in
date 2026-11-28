import { useMemo, useState } from 'react'
import { addDays, daysInMonth, fromISO, monthKey, monthLabel, shiftMonth, startOfWeek, today as todayISO } from '../lib/dates'
import { completionRate, consistentThreshold } from '../lib/stats'
import type { Habit, HabitLog } from '../lib/types'
import { PixelIcon } from './PixelIcon'

type Props = {
  habits: Habit[]
  logs: HabitLog[]
  counts: Map<string, number>
  streak: number
  totalConsistent: number
}

export function Progress({ habits, logs, counts, streak, totalConsistent }: Props) {
  const t = todayISO()
  const [month, setMonth] = useState(monthKey(t))
  const ids = habits.map((h) => h.id)
  const days = daysInMonth(month)
  const lastDay = days[days.length - 1] < t ? days[days.length - 1] : t
  const isFuture = days[0] > t
  const need = consistentThreshold(habits.length)

  const monthPct = isFuture ? 0 : completionRate(logs, ids, days[0], lastDay)
  const weekStart = startOfWeek(t)
  const weekPct = completionRate(logs, ids, weekStart, t)
  const consistentInMonth = days.filter((d) => (counts.get(d) ?? 0) >= need).length

  // Últimas 8 semanas
  const weeks = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const from = addDays(weekStart, -7 * (7 - i))
      const to = i === 7 ? t : addDays(from, 6)
      return { from, pct: completionRate(logs, ids, from, to) }
    })
  }, [logs, ids.join(), weekStart, t])

  const byHabit = useMemo(() => {
    const m = new Map<string, HabitLog>()
    for (const l of logs) if (monthKey(l.date) === month) m.set(`${l.habit_id}|${l.date}`, l)
    return m
  }, [logs, month])

  const firstDow = (fromISO(days[0]).getDay() + 6) % 7

  return (
    <div className="screen">
      <header className="hello">
        <p className="eyebrow">Mi progreso</p>
        <div className="date-nav">
          <button className="icon-btn" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Mes anterior">‹</button>
          <h1>{monthLabel(month)}</h1>
          <button className="icon-btn" onClick={() => setMonth(shiftMonth(month, 1))} disabled={month >= monthKey(t)} aria-label="Mes siguiente">›</button>
        </div>
      </header>

      <section className="stats">
        <div className="stat card"><span className="stat__n">{monthPct}%</span><span className="muted">este mes</span></div>
        <div className="stat card"><span className="stat__n">{weekPct}%</span><span className="muted">esta semana</span></div>
        <div className="stat card stat--yellow"><span className="stat__n">{streak}</span><span className="muted">días de racha</span></div>
        <div className="stat card"><span className="stat__n">{consistentInMonth}</span><span className="muted">días consistentes</span></div>
      </section>

      <section className="card">
        <h2>Últimas 8 semanas</h2>
        <div className="bars" role="img" aria-label="Cumplimiento por semana">
          {weeks.map((w) => (
            <div key={w.from} className="bar">
              <span className="bar__val">{w.pct}%</span>
              <span className="bar__fill" style={{ height: `${Math.max(w.pct, 2)}%` }} />
              <span className="bar__label">{fromISO(w.from).getDate()}/{fromISO(w.from).getMonth() + 1}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Calendario del mes</h2>
        <p className="muted small">Más color = más hábitos cumplidos. Un día consistente es {need} de {habits.length}.</p>
        <div className="cal">
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i} className="cal__dow">{d}</span>)}
          {Array.from({ length: firstDow }, (_, i) => <span key={`e${i}`} />)}
          {days.map((d) => {
            const c = counts.get(d) ?? 0
            const level = d > t ? -1 : c === 0 ? 0 : c >= habits.length ? 4 : c >= need ? 3 : c >= need / 2 ? 2 : 1
            return (
              <span key={d} className={`cal__day lvl${level}`} title={`${c} hábitos`}>
                {fromISO(d).getDate()}
              </span>
            )
          })}
        </div>
      </section>

      <section className="card">
        <h2>Por hábito</h2>
        <ul className="per-habit">
          {habits.map((h) => {
            const pct = isFuture ? 0 : completionRate(logs, [h.id], days[0], lastDay)
            const vals = days.map((d) => byHabit.get(`${h.id}|${d}`)?.value).filter((v): v is number => v != null)
            const extra = !h.metric_unit || !vals.length
              ? null
              : h.metric_unit === 'h'
                ? `Promedio ${(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)} h`
                : `Total ${vals.reduce((a, b) => a + b, 0)} ${h.metric_unit}`
            return (
              <li key={h.id}>
                <div className="per-habit__head">
                  <PixelIcon name={h.icon} size={22} />
                  <span className="per-habit__name">{h.name}</span>
                  <span className="per-habit__pct">{pct}%</span>
                </div>
                <div className="strip">
                  {days.map((d) => (
                    <span key={d} className={`strip__cell ${d > t ? 'future' : byHabit.get(`${h.id}|${d}`)?.done ? 'on' : ''}`} />
                  ))}
                </div>
                {extra && <p className="muted small">{extra}</p>}
              </li>
            )
          })}
        </ul>
      </section>

      <p className="muted small center">Días consistentes desde que empezaste: {totalConsistent}</p>
    </div>
  )
}
