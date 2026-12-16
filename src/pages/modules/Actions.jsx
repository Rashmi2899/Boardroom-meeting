import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useBoard } from '../../store/BoardStore.jsx'
import { fmtDate } from '../../utils/time.js'
import { isOverdue } from '../../utils/status.js'

const emptyForm = { title: '', owner: '', due: '', decisionId: '' }

export default function Actions() {
  const { actions, decisions, addAction, setActionStatus } = useBoard()
  const [form, setForm] = useState(emptyForm)
  const [tab, setTab] = useState('open')
  const [error, setError] = useState('')

  const shown = actions.filter((action) => {
    if (tab === 'all') return true
    if (tab === 'overdue') return isOverdue(action)
    if (tab === 'open') return action.status !== 'done'
    return action.status === tab
  })

  const decisionName = (id) => decisions.find((decision) => decision.id === id)?.title || '—'

  const submit = (event) => {
    event.preventDefault()
    if (!form.title.trim()) {
      setError('Enter a task before adding the action.')
      return
    }

    const linkedDecision = decisions.find((decision) => decision.id === form.decisionId)
    addAction({
      ...form,
      title: form.title.trim(),
      owner: form.owner.trim(),
      meetingId: linkedDecision?.meetingId || '',
    })
    setForm(emptyForm)
    setError('')
  }

  return (
    <div className="content">
      <div className="page-head"><h2>Action Items</h2></div>

      <form className="card" onSubmit={submit} noValidate>
        <div className="form-row">
          <input
            placeholder="Task"
            aria-label="Task"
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
            aria-label="Due date"
            value={form.due}
            onChange={(event) => setForm({ ...form, due: event.target.value })}
          />
          <select
            aria-label="Link to decision"
            value={form.decisionId}
            onChange={(event) => setForm({ ...form, decisionId: event.target.value })}
          >
            <option value="">Link to decision (optional)</option>
            {decisions.map((decision) => (
              <option key={decision.id} value={decision.id}>{decision.title}</option>
            ))}
          </select>
        </div>
        {error && <p className="alert" role="alert">{error}</p>}
        <button className="btn gold" type="submit">Add action</button>
      </form>

      <div className="section">
        <div className="tabs action-tabs" role="group" aria-label="Filter actions">
          {['open', 'overdue', 'done', 'all'].map((status) => (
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
                <tr><th>Task</th><th>Owner</th><th>Decision</th><th>Due</th><th>Actions</th></tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {shown.map((action) => {
                    const overdue = isOverdue(action)
                    return (
                      <motion.tr
                        key={action.id}
                        layout
                        className={action.status === 'done' ? 'row-done' : overdue ? 'row-overdue' : ''}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 12 }}
                        transition={{ duration: 0.25 }}
                      >
                        <td>{action.title}</td>
                        <td>{action.owner || '—'}</td>
                        <td>{decisionName(action.decisionId)}</td>
                        <td className={overdue ? 'due-overdue' : ''}>{action.due ? fmtDate(action.due) : '—'}</td>
                        <td>
                          {action.status === 'done'
                            ? <button className="btn btn-ghost sm" onClick={() => setActionStatus(action.id, 'pending')}>Reopen</button>
                            : <button className="btn sm" onClick={() => setActionStatus(action.id, 'done')}>Mark done</button>}
                        </td>
                      </motion.tr>
                    )
                  })}
                  {shown.length === 0 && (
                    <motion.tr key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                      <td className="empty" colSpan={5}>Nothing here.</td>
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
