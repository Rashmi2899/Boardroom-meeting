import { todayISO } from './time.js'
export const isOverdue = (a) => Boolean(a.due) && a.status !== 'done' && a.due < todayISO()
export const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0)
export const tone = { approved: 'completed', done: 'completed', rejected: 'cancelled', overdue: 'cancelled', pending: 'scheduled', draft: 'scheduled', deferred: 'scheduled' }
