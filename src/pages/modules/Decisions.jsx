import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useBoard } from '../../store/BoardStore.jsx'
import { fmtDate, todayISO } from '../../utils/time.js'

const badge = { approved: 'ok', pending: 'warn', rejected: 'bad' }

export default function Decisions() {
  const { meetings, decisions, addDecision, setDecisionStatus } = useBoard()
  const [form, setForm] = useState({
    title: '',
    owner: '',
    date: todayISO(),
    meetingId: meetings[0]?.id || '',
  })
  const [tab, setTab] = useState('all')
  const [error, setError] = useState('')

  const shown = tab === 'all' ? decisions : decisions.filter((decision) => decision.status === tab)

  const submit = (event) => {
    event.preventDefault()
    if (!form.title.trim() || !form.owner.trim() || !form.date || !form.meetingId) {
      setError('Choose a meeting and provide a title, owner and date.')
      return
    }

    addDecision({ ...form, title: form.title.trim(), status: 'pending' })
    setForm({ title: '', owner: '', date: todayISO(), meetingId: meetings[0]?.id || '' })
    setError('')
  }

  return (
    <div className="content">
      <div className="page-head"><h2>Decisions</h2></div>

      <form className="card" onSubmit={submit} noValidate>
        <div className="form-row">
          <input
            placeholder="Decision title"
            aria-label="Decision title"
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
          />
          <input
            placeholder="Owner"
            aria-label="Owner"
            value={form.owner}
            onChange={(event) => setForm({ ...form, owner: event.target.value })}
          />
          <input
            type="date"
            aria-label="Decision date"
            value={form.date}
            onChange={(event) => setForm({ ...form, date: event.target.value })}
          />
          <select
            aria-label="Meeting"
            value={form.meetingId}
            onChange={(event) => setForm({ ...form, meetingId: event.target.value })}
          >
            <option value="">Choose meeting</option>
            {meetings.map((meeting) => <option key={meeting.id} value={meeting.id}>{meeting.title}</option>)}
          </select>
        </div>
        {error && <p className="alert" role="alert">{error}</p>}
        <button className="btn gold" type="submit">Add decision</button>
      </form>

      <div className="section">
        <div className="tabs decision-tabs" aria-label="Filter decisions">
          {['all', 'pending', 'approved', 'rejected'].map((status) => (
            <button
              key={status}
              type="button"
              className={'tab' + (tab === status ? ' active' : '')}
              aria-pressed={tab === status}
              onClick={() => setTab(status)}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="card">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Decision</th><th>Owner</th><th>Date</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {shown.map((decision) => (
                    <motion.tr
                      key={decision.id}
                      layout
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 12 }}
                      transition={{ duration: 0.25 }}
                    >
                      <td>{decision.title}</td>
                      <td>{decision.owner}</td>
                      <td>{decision.date ? fmtDate(decision.date) : '—'}</td>
                      <td><span className={'badge ' + (badge[decision.status] || 'warn')}>{decision.status}</span></td>
                      <td>
                        {decision.status === 'pending' && (
                          <>
                            <button className="btn btn-ghost sm" onClick={() => setDecisionStatus(decision.id, 'approved')}>Approve</button>{' '}
                            <button className="btn btn-ghost sm" onClick={() => setDecisionStatus(decision.id, 'rejected')}>Reject</button>
                          </>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                  {shown.length === 0 && (
                    <motion.tr key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                      <td className="empty" colSpan={5}>No decisions here.</td>
                    </motion.tr>
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
