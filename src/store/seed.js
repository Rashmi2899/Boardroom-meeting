import { addDays, todayISO } from '../utils/time.js'

// Sample data so every screen has something to show on first run.
export function seed() {
  const t = todayISO()
  return {
    version: 1,
    meetings: [
      { id: 'm1', title: 'Q4 Board Review', date: addDays(t, 2), start: '10:00', end: '12:00', room: 'Boardroom A', attendees: ['Anita Rao', 'Vikram Shah', 'Meera Iyer', 'Rohan Das'], status: 'scheduled' },
      { id: 'm2', title: 'Budget Approval Meeting', date: addDays(t, 6), start: '14:00', end: '15:30', room: 'Conference Hall', attendees: ['Anita Rao', 'Karan Mehta', 'Sneha Pillai'], status: 'scheduled' },
      { id: 'm3', title: 'Risk & Compliance Committee', date: addDays(t, -5), start: '11:00', end: '12:00', room: 'Boardroom B', attendees: ['Vikram Shah', 'Meera Iyer'], status: 'completed' },
    ],
    minutes: [{ id: 'n1', meetingId: 'm3', present: ['Vikram Shah', 'Meera Iyer'], notes: 'Audit findings reviewed. Two policy updates agreed.', status: 'approved' }],
    decisions: [{ id: 'd1', meetingId: 'm3', title: 'Adopt revised data retention policy', owner: 'Meera Iyer', votesFor: 2, votesAgainst: 0, status: 'approved' }],
    actions: [
      { id: 't1', meetingId: 'm3', title: 'Close open audit observations', owner: 'Vikram Shah', due: addDays(t, -1), status: 'pending' },
      { id: 't2', meetingId: 'm3', title: 'Publish updated policy', owner: 'Meera Iyer', due: addDays(t, 7), status: 'done' },
    ],
    agenda: [
      { id: 'a1', meetingId: 'm1', title: 'Call to order and apology for absence', presenter: 'Anita Rao', minutes: 10, notes: '' },
      { id: 'a2', meetingId: 'm1', title: 'Review of Q4 financial results', presenter: 'Vikram Shah', minutes: 40, notes: 'Circulate the P&L deck beforehand.' },
      { id: 'a3', meetingId: 'm1', title: 'Expansion proposal: Pune office', presenter: 'Rohan Das', minutes: 45, notes: '' },
      { id: 'a4', meetingId: 'm1', title: 'Any other business', presenter: 'Anita Rao', minutes: 15, notes: '' },
      { id: 'a5', meetingId: 'm2', title: 'FY budget overview', presenter: 'Karan Mehta', minutes: 30, notes: '' },
      { id: 'a6', meetingId: 'm2', title: 'Department-wise allocation', presenter: 'Sneha Pillai', minutes: 40, notes: '' },
      { id: 'a7', meetingId: 'm3', title: 'Audit findings', presenter: 'Meera Iyer', minutes: 35, notes: '' },
      { id: 'a8', meetingId: 'm3', title: 'Policy updates', presenter: 'Vikram Shah', minutes: 20, notes: '' },
    ],
  }
}
