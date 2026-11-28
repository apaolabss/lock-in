import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { DEFAULT_HABITS } from './defaults'
import { addDays, today } from './dates'
import type { Habit, HabitLog, LogPatch } from './types'

export type Api = {
  demo: boolean
  getUserEmail(): Promise<string | null>
  onAuthChange(cb: (signedIn: boolean) => void): () => void
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>
  loadHabits(): Promise<Habit[]>
  loadLogs(): Promise<HabitLog[]>
  saveLog(habitId: string, date: string, patch: LogPatch): Promise<HabitLog>
}

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const isDemo = import.meta.env.VITE_DEMO === 'true'

export const configured = isDemo || Boolean(url && key)

function supabaseApi(sb: SupabaseClient): Api {
  const habitCols = 'id,name,icon,metric_unit,metric_goal,sort_order,archived'
  const logCols = 'habit_id,date,done,value,note'
  return {
    demo: false,
    async getUserEmail() {
      const { data } = await sb.auth.getSession()
      return data.session?.user.email ?? null
    },
    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange((_e, session) => cb(Boolean(session)))
      return () => data.subscription.unsubscribe()
    },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password })
      if (!error) return
      if (error.code === 'invalid_credentials') throw new Error('Correo o contraseña incorrectos. Usa la contraseña de tu usuaria (Authentication → Users), no la de la base de datos.')
      if (error.code === 'email_not_confirmed') throw new Error('Tu usuaria no está confirmada. En Supabase créala de nuevo marcando "Auto Confirm User".')
      throw new Error(error.message)
    },
    async signOut() {
      await sb.auth.signOut()
    },
    async loadHabits() {
      let { data, error } = await sb.from('habits').select(habitCols).eq('archived', false).order('sort_order')
      if (error) throw error
      if (!data?.length) {
        // Primera vez: crea los 8 hábitos. "ignoreDuplicates" evita repetirlos si se abre en dos pestañas.
        const { error: e2 } = await sb.from('habits').upsert(DEFAULT_HABITS, { onConflict: 'user_id,name', ignoreDuplicates: true })
        if (e2) throw e2
        ;({ data, error } = await sb.from('habits').select(habitCols).eq('archived', false).order('sort_order'))
        if (error) throw error
      }
      return (data ?? []) as Habit[]
    },
    async loadLogs() {
      // Supabase entrega máximo 1000 filas por consulta; se piden por páginas.
      const all: HabitLog[] = []
      for (let from = 0; ; from += 1000) {
        const { data, error } = await sb.from('habit_logs').select(logCols).order('date').range(from, from + 999)
        if (error) throw error
        all.push(...((data ?? []) as HabitLog[]))
        if (!data || data.length < 1000) break
      }
      return all.map((l) => ({ ...l, value: l.value === null ? null : Number(l.value) }))
    },
    async saveLog(habitId, date, patch) {
      const { data, error } = await sb
        .from('habit_logs')
        .upsert({ habit_id: habitId, date, ...patch, updated_at: new Date().toISOString() }, { onConflict: 'habit_id,date' })
        .select(logCols)
        .single()
      if (error) throw error
      return { ...(data as HabitLog), value: data.value === null ? null : Number(data.value) }
    },
  }
}

/** Solo para probar el diseño en local (npm run demo). No guarda nada. */
function demoApi(): Api {
  const habits: Habit[] = DEFAULT_HABITS.map((h, i) => ({ ...h, id: `h${i + 1}`, archived: false }))
  const logs = new Map<string, HabitLog>()
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const t = today()
  // En demo, ?dias=N cambia cuántos días de ejemplo se generan (para ver otras etapas).
  const days = Number(new URLSearchParams(location.search).get('dias') ?? 40)
  for (let back = days; back >= 1; back--) {
    const date = addDays(t, -back)
    const good = rand() > 0.2
    for (const h of habits) {
      if (rand() < (good ? 0.8 : 0.3)) {
        const value = h.metric_unit === 'h' ? 6 + Math.round(rand() * 3) : h.metric_unit ? Math.round(rand() * 40) + 5 : null
        logs.set(`${h.id}|${date}`, { habit_id: h.id, date, done: true, value, note: null })
      }
    }
  }
  let signedIn = true
  const listeners = new Set<(s: boolean) => void>()
  return {
    demo: true,
    async getUserEmail() {
      return signedIn ? 'demo@lockin.app' : null
    },
    onAuthChange(cb) {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    async signIn() {
      signedIn = true
      listeners.forEach((l) => l(true))
    },
    async signOut() {
      signedIn = false
      listeners.forEach((l) => l(false))
    },
    async loadHabits() {
      return habits
    },
    async loadLogs() {
      return [...logs.values()]
    },
    async saveLog(habitId, date, patch) {
      await new Promise((r) => setTimeout(r, 150))
      const k = `${habitId}|${date}`
      const cur = logs.get(k) ?? { habit_id: habitId, date, done: false, value: null, note: null }
      const next = { ...cur, ...patch }
      logs.set(k, next)
      return next
    },
  }
}

export const api: Api | null = isDemo
  ? demoApi()
  : url && key
    ? supabaseApi(createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } }))
    : null
