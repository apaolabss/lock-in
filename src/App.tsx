import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api, configured } from './lib/data'
import { today as todayISO } from './lib/dates'
import { consistentThreshold, currentStreak, doneCountByDate, stageFor, totalConsistentDays } from './lib/stats'
import type { Habit, HabitLog, LogPatch } from './lib/types'
import { FlowerShop } from './components/FlowerShop'
import { Login, NotConfigured } from './components/Login'
import { PixelIcon } from './components/PixelIcon'
import { Progress } from './components/Progress'
import { Today } from './components/Today'

type Tab = 'today' | 'progress' | 'shop'
type Toast = { text: string; kind: 'ok' | 'error' } | null

const NAME = (import.meta.env.VITE_DISPLAY_NAME as string | undefined) || 'Andrea'
const key = (habitId: string, date: string) => `${habitId}|${date}`

export default function App() {
  const [auth, setAuth] = useState<'loading' | 'in' | 'out'>('loading')
  const [habits, setHabits] = useState<Habit[]>([])
  const [logs, setLogs] = useState<Map<string, HabitLog>>(new Map())
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [tab, setTab] = useState<Tab>('today')
  const [date, setDate] = useState(todayISO())
  const [toast, setToast] = useState<Toast>(null)

  useEffect(() => {
    if (!api) return
    api.getUserEmail().then((e) => setAuth(e ? 'in' : 'out'))
    return api.onAuthChange((s) => setAuth(s ? 'in' : 'out'))
  }, [])

  const load = useCallback(async () => {
    if (!api) return
    setLoadError(null)
    try {
      const [h, l] = await Promise.all([api.loadHabits(), api.loadLogs()])
      setHabits(h)
      setLogs(new Map(l.map((x) => [key(x.habit_id, x.date), x])))
      setLoaded(true)
    } catch {
      setLoadError('No pudimos cargar tus datos. Revisa tu conexión e intenta de nuevo.')
    }
  }, [])

  useEffect(() => {
    if (auth === 'in') load()
    if (auth === 'out') {
      setLoaded(false)
      setHabits([])
      setLogs(new Map())
    }
  }, [auth, load])

  // Si dejas la app abierta en "hoy" y pasa la medianoche, al volver se mueve al nuevo día.
  const lastToday = useRef(todayISO())
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== 'visible') return
      const now = todayISO()
      setDate((d) => (d === lastToday.current ? now : d))
      lastToday.current = now
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const showToast = (t: Toast) => {
    setToast(t)
    setTimeout(() => setToast(null), t?.kind === 'error' ? 4000 : 1500)
  }

  const save = useCallback(async (habitId: string, d: string, patch: LogPatch) => {
    const k = key(habitId, d)
    let previous: HabitLog | undefined
    // Cambio inmediato en pantalla; si falla al guardar, se revierte.
    setLogs((m) => {
      previous = m.get(k)
      const next = new Map(m)
      next.set(k, { habit_id: habitId, date: d, done: false, value: null, note: null, ...previous, ...patch })
      return next
    })
    try {
      const saved = await api!.saveLog(habitId, d, patch)
      setLogs((m) => new Map(m).set(k, saved))
      showToast({ text: 'Guardado ✓', kind: 'ok' })
    } catch {
      setLogs((m) => {
        const next = new Map(m)
        if (previous) next.set(k, previous)
        else next.delete(k)
        return next
      })
      showToast({ text: 'No se guardó. Revisa tu conexión e intenta otra vez.', kind: 'error' })
    }
  }, [])

  const logList = useMemo(() => [...logs.values()], [logs])
  const habitIds = useMemo(() => new Set(habits.map((h) => h.id)), [habits])
  const counts = useMemo(() => doneCountByDate(logList, habitIds), [logList, habitIds])
  const streak = useMemo(() => currentStreak(counts, habits.length), [counts, habits.length])
  const totalConsistent = useMemo(() => totalConsistentDays(counts, habits.length), [counts, habits.length])
  const stage = stageFor(totalConsistent)

  if (!configured || !api) return <NotConfigured />
  if (auth === 'loading') return <Splash />
  if (auth === 'out') return <Login />
  if (loadError)
    return (
      <main className="login">
        <div className="card">
          <p className="error">{loadError}</p>
          <button className="btn btn--primary" onClick={load}>Reintentar</button>
        </div>
      </main>
    )
  if (!loaded) return <Splash />

  return (
    <div className="app">
      {api.demo && <div className="demo-banner">Modo demo: datos de ejemplo, no se guardan.</div>}
      <div className="topbar">
        <span className="brand brand--small">LOCK IN.</span>
        <button className="link small" onClick={() => api!.signOut()}>Cerrar sesión</button>
      </div>
      <main>
        {tab === 'today' && (
          <Today
            name={NAME}
            date={date}
            setDate={setDate}
            habits={habits}
            logFor={(h, d) => logs.get(key(h, d))}
            onSave={save}
            streak={streak}
            stage={{ index: stage.index, name: stage.stage.name, daysInStage: stage.daysInStage }}
            goGarden={() => setTab('shop')}
          />
        )}
        {tab === 'progress' && <Progress habits={habits} logs={logList} counts={counts} streak={streak} totalConsistent={totalConsistent} />}
        {tab === 'shop' && <FlowerShop total={totalConsistent} stage={stage} need={consistentThreshold(habits.length)} habitCount={habits.length} />}
      </main>
      <nav className="tabbar" aria-label="Navegación">
        {([
          ['today', 'Hoy', 'star'],
          ['progress', 'Progreso', 'book'],
          ['shop', 'Florería', 'flower'],
        ] as const).map(([id, label, icon]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => { setTab(id); window.scrollTo(0, 0) }} aria-current={tab === id ? 'page' : undefined}>
            <PixelIcon name={icon} size={22} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      {toast && <div className={`toast toast--${toast.kind}`} role="status">{toast.text}</div>}
    </div>
  )
}

function Splash() {
  return (
    <main className="login">
      <div className="login__brand pulse">
        <PixelIcon name="flower" size={56} />
        <p className="tagline">Regando tus flores…</p>
      </div>
    </main>
  )
}
