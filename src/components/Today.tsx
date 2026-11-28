import { addDays, greeting, longDate, today as todayISO } from '../lib/dates'
import { consistentThreshold } from '../lib/stats'
import type { Habit, HabitLog, LogPatch } from '../lib/types'
import { Garden } from './Garden'
import { HabitRow } from './HabitRow'

type Props = {
  name: string
  date: string
  setDate: (d: string) => void
  habits: Habit[]
  logFor: (habitId: string, date: string) => HabitLog | undefined
  onSave: (habitId: string, date: string, patch: LogPatch) => void
  streak: number
  stage: { index: number; name: string; daysInStage: number }
  goGarden: () => void
}

export function Today({ name, date, setDate, habits, logFor, onSave, streak, stage, goGarden }: Props) {
  const t = todayISO()
  const isToday = date === t
  const doneCount = habits.filter((h) => logFor(h.id, date)?.done).length
  const pct = habits.length ? Math.round((doneCount / habits.length) * 100) : 0
  const need = consistentThreshold(habits.length)
  const left = habits.length - doneCount

  let message = `Te faltan ${left} para un día completo.`
  if (doneCount === 0) message = isToday ? 'Un hábito a la vez. Empieza por el más fácil.' : 'Sin registros este día.'
  else if (left === 0) message = '¡Día completo! Tu florería lo nota.'
  else if (doneCount >= need) message = `Día consistente ✿ Te faltan ${left} para completarlo.`

  return (
    <div className="screen">
      <header className="hello">
        <p className="eyebrow">{greeting()}, {name}</p>
        <div className="date-nav">
          <button className="icon-btn" onClick={() => setDate(addDays(date, -1))} aria-label="Día anterior">‹</button>
          <h1>{isToday ? 'Hoy' : longDate(date)}</h1>
          <button className="icon-btn" onClick={() => setDate(addDays(date, 1))} disabled={isToday} aria-label="Día siguiente">›</button>
        </div>
        <p className="muted">{isToday ? longDate(date) : <button className="link" onClick={() => setDate(t)}>Volver a hoy</button>}</p>
      </header>

      <section className="card summary">
        <div className="ring" style={{ ['--p' as string]: pct }}>
          <span>{pct}%</span>
        </div>
        <div className="summary__text">
          <p className="summary__count">
            <strong>{doneCount}</strong> de {habits.length} hábitos
          </p>
          <p className="muted">{message}</p>
          <div className="chips">
            <span className="chip chip--yellow">Racha: {streak} {streak === 1 ? 'día' : 'días'}</span>
          </div>
        </div>
      </section>

      <ul className="habits">
        {habits.map((h) => (
          <HabitRow key={h.id + date} habit={h} log={logFor(h.id, date)} onSave={(p) => onSave(h.id, date, p)} />
        ))}
      </ul>

      <button className="card garden-card" onClick={goGarden}>
        <Garden stage={stage.index} daysInStage={stage.daysInStage} compact />
        <span className="garden-card__label">
          <span className="eyebrow">Tu florería</span>
          <strong>{stage.name}</strong>
        </span>
      </button>
    </div>
  )
}
