import type { Habit } from './types'

// Los 8 hábitos iniciales. Se crean una sola vez, la primera vez que entras.
export const DEFAULT_HABITS: Omit<Habit, 'id' | 'archived'>[] = [
  { name: 'Movimiento diario', icon: 'move', metric_unit: 'min', metric_goal: null, sort_order: 1 },
  { name: 'Suplementos', icon: 'pill', metric_unit: null, metric_goal: null, sort_order: 2 },
  { name: 'Pasear a mis perros', icon: 'paw', metric_unit: null, metric_goal: null, sort_order: 3 },
  { name: 'Dormir +7 horas', icon: 'moon', metric_unit: 'h', metric_goal: 7, sort_order: 4 },
  { name: 'Leer al menos una página', icon: 'book', metric_unit: 'págs', metric_goal: 1, sort_order: 5 },
  { name: 'Journaling', icon: 'pen', metric_unit: null, metric_goal: null, sort_order: 6 },
  { name: 'Alimentación saludable', icon: 'apple', metric_unit: null, metric_goal: null, sort_order: 7 },
  { name: 'Avanzar en Neta', icon: 'laptop', metric_unit: 'min', metric_goal: null, sort_order: 8 },
]
