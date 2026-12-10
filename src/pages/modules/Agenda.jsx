import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useBoard } from '../../store/BoardStore.jsx'
import { byDateTime, meetingMinutes } from '../../utils/meetings.js'
import { fmtDate, fromMin, todayISO, toMin } from '../../utils/time.js'
import { StatCard, StatGrid, spring } from '../../components/ui.jsx'

const blank = { title: '', presenter: '', minutes: 15, notes: '' }

export default function Agenda() {
  const { meetings, agenda, addAgendaItem, updateAgendaItem, deleteAgendaItem, moveAgendaItem } = useBoard()
  const [params, setParams] = useSearchParams()
  const [f, setF] = useState(blank)
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')

  const sorted = useMemo(() => [...meetings].sort(byDateTime), [meetings])
  const fallback = (sorted.find((m) => m.status === 'scheduled' && m.date >= todayISO()) || sorted[sorted.length - 1])?.id
  const meeting = sorted.find((m) => m.id === params.get('meeting')) || sorted.find((m) => m.id === fallback)

  if (!meeting) return <div className="content"><div className="empty">No meetings yet. <Link to="/app/scheduling">Schedule one</Link> first, then build its agenda.</div></div>

  const items = agenda.filter((i) => i.meetingId === meeting.id)
  const planned = items.reduce((s, i) => s + i.minutes, 0)
  const total = meetingMinutes(meeting)
  const diff = total - planned
  let clock = toMin(meeting.start)
  const starts = items.map((i) => { const s = clock; clock += i.minutes; return s })

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const reset = () => { setF(blank); setEditId(null); setError('') }

  const submit = (e) => {
    e.preventDefault()
    const minutes = Number(f.minutes)
    if (!f.title.trim()) return setError('Agenda item title is required.')
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 480) return setError('Duration must be between 1 and 480 minutes.')
    const data = { title: f.title.trim(), presenter: f.presenter.trim(), minutes, notes: f.notes.trim() }
    if (editId) updateAgendaItem(editId, data)
    else addAgendaItem({ ...data, meetingId: meeting.id })
    reset()
  }
  const edit = (i) => { setEditId(i.id); setF({ title: i.title, presenter: i.presenter, minutes: i.minutes, notes: i.notes }); setError('') }

  return (
    <div className="content">
      <div className="toolbar">
        <label className="inline">Meeting
          <select value={meeting.id} onChange={(e) => { setParams({ meeting: e.target.value }); reset() }}>
            {sorted.map((m) => <option key={m.id} value={m.id}>{fmtDate(m.date)} · {m.title}</option>)}
          </select>
        </label>
        <div className="meta">{meeting.start}–{meeting.end} · {meeting.room}</div>
      </div>

      <StatGrid>
        <StatCard label="Agenda items" value={items.length} tone="gold" />
        <StatCard label="Planned" value={planned} suffix=" min" />
        <StatCard label="Meeting length" value={total} suffix=" min" />
        <StatCard label={diff < 0 ? 'Over by' : 'Time free'} value={Math.abs(diff)} suffix=" min" tone={diff < 0 ? 'bad' : 'ok'} />
      </StatGrid>

      <form className="card form" onSubmit={submit} noValidate>
        <h3>{editId ? 'Edit agenda item' : 'Add agenda item'}</h3>
        <div className="form-grid">
          <label className="span2">Title<input value={f.title} onChange={set('title')} placeholder="e.g. Review of Q4 results" /></label>
          <label>Presenter<input value={f.presenter} onChange={set('presenter')} placeholder="Who leads this item" /></label>
          <label>Minutes<input type="number" min="1" max="480" value={f.minutes} onChange={set('minutes')} /></label>
          <label className="span2">Notes<textarea rows={2} value={f.notes} onChange={set('notes')} placeholder="Papers to read, decisions needed…" /></label>
        </div>
        {error && <div className="alert" role="alert">{error}</div>}
        <div className="row">
          <button className="btn gold" type="submit">{editId ? 'Save item' : 'Add item'}</button>
          {editId && <button className="btn" type="button" onClick={reset}>Cancel</button>}
        </div>
      </form>

      {items.length === 0 ? <div className="empty">This meeting has no agenda yet. Add the first item above.</div> : (
        <ol className="agenda">
          <AnimatePresence initial={false} mode="popLayout">
            {items.map((i, n) => (
              <motion.li
                key={i.id}
                layout
                className="card agenda-item"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -30 }}
                whileHover={{ y: -2 }}
                transition={spring}
              >
                <div className="time">{fromMin(starts[n])}<small>{i.minutes} min</small></div>
                <div className="body">
                  <strong>{n + 1}. {i.title}</strong>
                  {i.presenter && <div className="meta">Presenter: {i.presenter}</div>}
                  {i.notes && <p>{i.notes}</p>}
                </div>
                <div className="acts">
                  <button className="btn sm" onClick={() => moveAgendaItem(i.id, -1)} disabled={n === 0} aria-label={`Move “${i.title}” up`}>↑</button>
                  <button className="btn sm" onClick={() => moveAgendaItem(i.id, 1)} disabled={n === items.length - 1} aria-label={`Move “${i.title}” down`}>↓</button>
                  <button className="btn sm" onClick={() => edit(i)}>Edit</button>
                  <button className="btn sm danger" onClick={() => deleteAgendaItem(i.id)}>Delete</button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      )}
    </div>
  )
}
