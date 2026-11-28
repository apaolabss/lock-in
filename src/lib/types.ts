export type Habit = {
  id: string
  name: string
  icon: string
  metric_unit: string | null
  metric_goal: number | null
  sort_order: number
  archived: boolean
}

export type HabitLog = {
  habit_id: string
  date: string
  done: boolean
  value: number | null
  note: string | null
}

export type LogPatch = Partial<Pick<HabitLog, 'done' | 'value' | 'note'>>
