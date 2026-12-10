import { useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../../components/Reveal.jsx'
import { StatCard, StatGrid } from '../../components/ui.jsx'
import { useBoard } from '../../store/BoardStore.jsx'
import { byDateTime } from '../../utils/meetings.js'
import { fmtDate, todayISO } from '../../utils/time.js'

export default function Minutes() {
  const { meetings } = useBoard()
  const sorted = [...meetings].sort(byDateTime)
  const [id, setId] = useState('')
  const meeting = sorted.find((m) => m.id === id) || sorted[0]
  if (!meeting) return <div className="content"><div className="empty"><Link to="/app/scheduling">Schedule a meeting</Link> first.</div></div>
  return (
    <div className="content">
      <div className="toolbar">
        <label className="inline">Meeting
          <select value={meeting.id} onChange={(e) => setId(e.target.value)}>
            {sorted.map((m) => <option key={m.id} value={m.id}>{fmtDate(m.date)}: {m.title}</option>)}
          </select>
        </label>
      </div>
      <Editor key={meeting.id} meeting={meeting} />
    </div>
  )
}

function Editor({ meeting }) {
  const { minutes, agenda, saveItem, updateMeeting } = useBoard()
  const saved = minutes.find((n) => n.meetingId === meeting.id)
  const [f, setF] = useState(saved || { meetingId: meeting.id, present: [], notes: '', status: 'draft' })
  const [msg, setMsg] = useState('')
  const locked = saved?.status === 'approved'
  const save = (status) => {
    if (!f.notes.trim()) return setMsg('Write the discussion notes before saving.')
    if (status === 'approved' && !f.present.length) return setMsg('Mark who attended before approving.')
    const data = { ...f, id: saved?.id, status }
    saveItem('minutes', data)
    setF(data)
    if (status === 'approved') updateMeeting(meeting.id, { status: 'completed' })
    setMsg(status === 'approved' ? 'Minutes approved.' : 'Draft saved.')
  }
  const toggle = (n) => setF({ ...f, present: f.present.includes(n) ? f.present.filter((x) => x !== n) : [...f.present, n] })
  return (
    <Reveal className="card form">
      <h3>Attendance</h3>
      <div className="row">
        {meeting.attendees.map((n) => (
          <label className="check" key={n}><input type="checkbox" disabled={locked} checked={f.present.includes(n)} onChange={() => toggle(n)} />{n}</label>
        ))}
      </div>
      <h3>Agenda</h3>
      <ol className="olist">{agenda.filter((a) => a.meetingId === meeting.id).map((a) => <li key={a.id}>{a.title}</li>)}</ol>
      <label>Discussion notes<textarea rows="8" readOnly={locked} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></label>
      {msg && <p className="meta" role="status">{msg}</p>}
      {locked ? <span className="badge completed">approved</span> : (
        <div className="row">
          <button className="btn" onClick={() => save('draft')}>Save draft</button>
          <button className="btn gold" onClick={() => save('approved')}>Approve minutes</button>
        </div>
      )}
    </Reveal>
  )
}
