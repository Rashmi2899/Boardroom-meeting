import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useBoard } from '../../store/BoardStore.jsx'
import { ROOMS, STATUSES, byDateTime, findClash, parseAttendees } from '../../utils/meetings.js'
import { addDays, fmtDate, todayISO, toMin } from '../../utils/time.js'
import { Avatars, StatCard, StatGrid, spring } from '../../components/ui.jsx'

const empty = () => ({ title: '', date: todayISO(), start: '10:00', end: '11:00', room: ROOMS[0], attendees: '' })
const dayOf = (iso) => new Date(iso + 'T00:00:00').getDate()
const monthOf = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short' })

function MeetingForm({ initial, editingId, meetings, onSave, onCancel }) {
  const [f, setF] = useState(initial)
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const attendees = parseAttendees(f.attendees)
    const draft = { ...f, title: f.title.trim(), attendees }
    if (!draft.title) return setError('Meeting title is required.')
    if (!draft.date) return setError('Please choose a date.')
    if (toMin(draft.end) <= toMin(draft.start)) return setError('End time must be after start time.')
    if (!attendees.length) return setError('Add at least one attendee (comma separated).')
    const clash = findClash(meetings, draft, editingId)
    if (clash) return setError(clash)
    onSave(draft)
  }

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h3>{editingId ? 'Edit meeting' : 'Schedule a meeting'}</h3>
      <div className="form-grid">
        <label className="span2">Title<input value={f.title} onChange={set('title')} placeholder="e.g. Q1 Strategy Review" /></label>
        <label>Date<input type="date" value={f.date} onChange={set('date')} /></label>
        <label>Room
          <select value={f.room} onChange={set('room')}>{ROOMS.map((r) => <option key={r}>{r}</option>)}</select>
        </label>
        <label>Start<input type="time" value={f.start} onChange={set('start')} /></label>
        <label>End<input type="time" value={f.end} onChange={set('end')} /></label>
        <label className="span2">Attendees<textarea rows={2} value={f.attendees} onChange={set('attendees')} placeholder="Anita Rao, Vikram Shah, …" /></label>
      </div>
      {error && <div className="alert" role="alert">{error}</div>}
      <div className="row">
        <button className="btn gold" type="submit">{editingId ? 'Save changes' : 'Schedule meeting'}</button>
        <button className="btn" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}

export default function Scheduling() {
  const { meetings, addMeeting, updateMeeting, deleteMeeting } = useBoard()
  const [tab, setTab] = useState('upcoming')
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null) // null | { id?, initial }

  const today = todayISO()
  const isUp = (m) => m.status === 'scheduled' && m.date >= today

  const counts = useMemo(() => ({
    upcoming: meetings.filter(isUp).length,
    week: meetings.filter((m) => isUp(m) && m.date <= addDays(today, 7)).length,
    completed: meetings.filter((m) => m.status === 'completed').length,
    cancelled: meetings.filter((m) => m.status === 'cancelled').length,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [meetings, today])

  const rows = useMemo(() => {
    let list = [...meetings].sort(byDateTime)
    if (tab === 'upcoming') list = list.filter(isUp)
    else if (tab === 'past') list = list.filter((m) => !isUp(m)).reverse()
    const s = q.trim().toLowerCase()
    return s ? list.filter((m) => (m.title + m.room + m.attendees.join(' ')).toLowerCase().includes(s)) : list
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetings, tab, q, today])

  const save = (draft) => {
    if (form.id) updateMeeting(form.id, draft)
    else addMeeting({ ...draft, status: 'scheduled' })
    setForm(null)
  }
  const edit = (m) => setForm({ id: m.id, initial: { ...m, attendees: m.attendees.join(', ') } })
  const remove = (m) => { if (window.confirm(`Delete “${m.title}” and its agenda?`)) deleteMeeting(m.id) }

  return (
    <div className="content">
      <StatGrid>
        <StatCard label="Upcoming" value={counts.upcoming} tone="gold" hint="scheduled meetings" />
        <StatCard label="Next 7 days" value={counts.week} hint="coming up soon" />
        <StatCard label="Completed" value={counts.completed} tone="ok" />
        <StatCard label="Cancelled" value={counts.cancelled} tone="bad" />
      </StatGrid>

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Filter meetings">
          {['upcoming', 'past', 'all'].map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={'tab' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>
              {tab === t && <motion.span layoutId="tab-pill" className="tab-pill" transition={spring} />}
              <span>{t}</span>
            </button>
          ))}
        </div>
        <input className="search" type="search" placeholder="Search title, room or person" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search meetings" />
        <button className="btn gold" onClick={() => setForm({ initial: empty() })}>+ Schedule meeting</button>
      </div>

      <AnimatePresence initial={false}>
        {form && (
          <motion.div key="form" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
            <MeetingForm key={form.id || 'new'} initial={form.initial} editingId={form.id} meetings={meetings} onSave={save} onCancel={() => setForm(null)} />
          </motion.div>
        )}
      </AnimatePresence>

      {rows.length === 0 ? (
        <div className="empty">No meetings here yet. Click “Schedule meeting” to add one.</div>
      ) : (
        <ul className="mtgs">
          <AnimatePresence initial={false} mode="popLayout">
            {rows.map((m, i) => (
              <motion.li
                key={m.id}
                layout
                className="mtg"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 8) * 0.04 } }}
                exit={{ opacity: 0, scale: 0.96 }}
                whileHover={{ y: -3 }}
                transition={spring}
              >
                <div className={'datebox ' + m.status}><b>{dayOf(m.date)}</b><span>{monthOf(m.date)}</span></div>
                <div className="info">
                  <h3>{m.title}</h3>
                  <div className="meta">{fmtDate(m.date)} · {m.start}–{m.end} · {m.room}</div>
                  <Avatars names={m.attendees} />
                </div>
                <select className={'badge ' + m.status} value={m.status} onChange={(e) => updateMeeting(m.id, { status: e.target.value })} aria-label={`Status of ${m.title}`}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <div className="acts">
                  <Link className="btn sm" to={`/app/agenda?meeting=${m.id}`}>Agenda</Link>
                  <button className="btn sm" onClick={() => edit(m)}>Edit</button>
                  <button className="btn sm danger" onClick={() => remove(m)}>Delete</button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}
