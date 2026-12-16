import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useBoard } from '../store/BoardStore.jsx'
import { tone } from '../utils/status.js'

// Shared add / edit / filter / delete screen for decisions and actions
export default function Register({ name, noun, fields, statuses, blank, statusOf = (i) => i.status }) {
  const board = useBoard()
  const [f, setF] = useState(blank)
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')
  const rows = board[name].filter((i) => filter === 'all' || statusOf(i) === filter)
  const submit = (e) => {
    e.preventDefault()
    const meetingId = f.meetingId || board.meetings[0]?.id
    if (!meetingId || !f.title.trim() || !f.owner.trim() || fields.some((x) => x.type === 'date' && !f[x.key])) return setError('Fill in the meeting, title, owner and date.')
    board.saveItem(name, { ...f, meetingId })
    setF(blank); setError('')
  }
  const input = (key, label, type = 'text') => (
    <label key={key}>{label}<input type={type} min="0" value={f[key]} onChange={(e) => setF({ ...f, [key]: type === 'number' ? Math.max(0, +e.target.value) : e.target.value })} /></label>
  )
  const select = (key, label, options) => (
    <label>{label}<select value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
  )
  return ( 
    <>
      <form className="card form" onSubmit={submit} noValidate>
        <h3>{f.id ? `Edit ${noun}` : `Add ${noun}`}</h3>
        <div className="form-grid">
          {select('meetingId', 'Meeting', board.meetings.map((m) => [m.id, m.title]))}
          {input('title', 'Title')}
          {input('owner', 'Owner')}
          {fields.map((x) => input(x.key, x.label, x.type))}
          {select('status', 'Status', statuses.map((s) => [s, s]))}
        </div>
        {error && <p className="alert" role="alert">{error}</p>}
        <div className="row"><button className="btn gold">Save {noun}</button>{f.id && <button type="button" className="btn" onClick={() => setF(blank)}>Cancel</button>}</div>
      </form>
      <div className="row">{['all', ...new Set([...statuses, ...board[name].map(statusOf)])].map((s) => <button key={s} className={'btn sm' + (filter === s ? ' gold' : '')} onClick={() => setFilter(s)}>{s}</button>)}</div>
      {!rows.length && <div className="empty">Nothing here yet.</div>}
      <AnimatePresence initial>
        {rows.map((i, n) => (
          <motion.div layout className="card item" key={i.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ delay: n * 0.05 }}>
            <div>
              <h3>{i.title}</h3>
              <p className="meta">{board.meetings.find((m) => m.id === i.meetingId)?.title} | {i.owner}{fields.map((x) => ` | ${x.label}: ${i[x.key]}`)}</p>
            </div>
            <span className={'badge ' + tone[statusOf(i)]}>{statusOf(i)}</span>
            <div className="row">
              <button className="btn sm" onClick={() => setF(i)}>Edit</button>
              <button className="btn sm danger" onClick={() => { if (window.confirm(`Delete this ${noun}?`)) { board.deleteItem(name, i.id); setF(blank) } }}>Delete</button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </>
  )
}
