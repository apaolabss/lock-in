import { useEffect, useState } from 'react'
import type { Habit, HabitLog, LogPatch } from '../lib/types'
import { PixelIcon } from './PixelIcon'

type Props = {
  habit: Habit
  log: HabitLog | undefined
  onSave: (patch: LogPatch) => void
}

export function HabitRow({ habit, log, onSave }: Props) {
  const done = log?.done ?? false
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(log?.value?.toString() ?? '')
  const [note, setNote] = useState(log?.note ?? '')
  const [pop, setPop] = useState(false)

  useEffect(() => {
    setValue(log?.value?.toString() ?? '')
    setNote(log?.note ?? '')
  }, [log?.value, log?.note, log?.date])

  function toggle() {
    if (!done) {
      setPop(true)
      setTimeout(() => setPop(false), 600)
    }
    onSave({ done: !done })
  }

  function commitValue() {
    const raw = value.replace(',', '.').trim()
    if (raw === (log?.value?.toString() ?? '')) return
    if (raw === '') return onSave({ value: null })
    const n = Number(raw)
    if (!Number.isFinite(n) || n < 0 || n > 10000) {
      setValue(log?.value?.toString() ?? '')
      return
    }
    const patch: LogPatch = { value: n }
    // Si llegas a la meta (ej. 7 h de sueño), el hábito se marca solo.
    if (habit.metric_goal !== null && n >= habit.metric_goal && !done) {
      patch.done = true
      setPop(true)
      setTimeout(() => setPop(false), 600)
    }
    onSave(patch)
  }

  function commitNote() {
    const t = note.trim()
    if (t === (log?.note ?? '')) return
    onSave({ note: t || null })
  }

  const summary = [log?.value != null && habit.metric_unit ? `${log.value} ${habit.metric_unit}` : null, log?.note ? 'nota' : null]
    .filter(Boolean)
    .join(' · ')

  return (
    <li className={`habit ${done ? 'habit--done' : ''}`}>
      <div className="habit__main">
        <button className="habit__tap" onClick={toggle} aria-pressed={done}>
          <span className="habit__icon">
            <PixelIcon name={habit.icon} />
          </span>
          <span className="habit__text">
            <span className="habit__name">{habit.name}</span>
            {summary && <span className="habit__meta">{summary}</span>}
          </span>
          <span className={`check ${done ? 'check--on' : ''} ${pop ? 'check--pop' : ''}`} aria-hidden="true">
            {done ? '✓' : ''}
          </span>
          {pop && <span className="xp-float">+1 ✿</span>}
        </button>
        <button className="habit__more" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={`Detalles de ${habit.name}`}>
          {open ? '–' : '+'}
        </button>
      </div>
      {open && (
        <div className="habit__details">
          {habit.metric_unit && (
            <label className="field-inline">
              <input
                inputMode="decimal"
                value={value}
                placeholder="0"
                onChange={(e) => setValue(e.target.value)}
                onBlur={commitValue}
                onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
              />
              <span>{habit.metric_unit}{habit.metric_goal ? ` (meta: ${habit.metric_goal})` : ''}</span>
            </label>
          )}
          <textarea
            rows={2}
            maxLength={2000}
            placeholder="Nota opcional…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={commitNote}
          />
        </div>
      )}
    </li>
  )
}
