import { toMin } from './time.js'

export const ROOMS = ['Boardroom A', 'Boardroom B', 'Conference Hall', 'Online (Video call)']
export const STATUSES = ['scheduled', 'completed', 'cancelled']

export const parseAttendees = (text) => {
  const seen = new Set()
  return text.split(/[,\n]/).map((s) => s.trim()).filter((s) => s && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase()))
}

// Returns a message if the draft clashes with another meeting (same room OR same person), else null
export function findClash(meetings, draft, ignoreId) {
  for (const m of meetings) {
    if (m.id === ignoreId || m.status === 'cancelled' || m.date !== draft.date) continue
    const overlap = toMin(draft.start) < toMin(m.end) && toMin(m.start) < toMin(draft.end)
    if (!overlap) continue
    if (m.room === draft.room) return `Room clash: ${m.room} is already booked for “${m.title}” (${m.start}–${m.end}).`
    const mine = m.attendees.map((a) => a.toLowerCase())
    const shared = draft.attendees.filter((a) => mine.includes(a.toLowerCase()))
    if (shared.length) return `Attendee clash: ${shared.join(', ')} already in “${m.title}” (${m.start}–${m.end}).`
  }
  return null
}

export const meetingMinutes = (m) => toMin(m.end) - toMin(m.start)
export const byDateTime = (a, b) => (a.date + a.start).localeCompare(b.date + b.start)
