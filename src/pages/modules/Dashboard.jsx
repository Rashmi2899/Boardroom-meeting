import { Link } from 'react-router-dom'
import { CountUp } from '../../components/ui.jsx'
import Reveal from '../../components/Reveal.jsx'
import { useBoard } from '../../store/BoardStore.jsx'
import { byDateTime } from '../../utils/meetings.js'
import { fmtDate, todayISO } from '../../utils/time.js'
import { isOverdue } from '../../utils/status.js'

export default function Dashboard() {
  const { meetings, decisions, actions } = useBoard()
  const today = todayISO()
  const upcoming = meetings
    .filter((m) => m.status === 'scheduled' && m.date >= today)
    .sort(byDateTime)
    .slice(0, 5)
  const open = actions.filter((a) => a.status !== 'done').sort((a, b) => a.due.localeCompare(b.due))
  const waiting = decisions.filter((d) => d.status === 'pending')
  const stats = [
    { label: 'Upcoming meetings', value: upcoming.length },
    { label: 'Decisions made', value: decisions.length },
    { label: 'Open action items', value: open.length },
    { label: 'Overdue', value: open.filter(isOverdue).length },
  ]

  return (
    <div className="content dashboard">
      <div className="page-head">
        <h2>At a glance</h2>
        <Link to="/app/scheduling" className="btn">+ New meeting</Link>
      </div>

      <div className="grid">
        {stats.map((stat, index) => (
          <Reveal key={stat.label} delay={index * 0.08}>
            <div className="card stat">
              <span className="label">{stat.label}</span>
              <span className="value"><CountUp to={stat.value} /></span>
            </div>
          </Reveal>
        ))}
      </div>

      <section className="section card">
        <h2><Link to="/app/scheduling">Upcoming meetings</Link></h2>
        {upcoming.length === 0 ? (
          <p className="empty">No upcoming meetings.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Title</th><th>Date</th><th>Time</th></tr>
              </thead>
              <tbody>
                {upcoming.map((meeting) => (
                  <tr key={meeting.id}>
                    <td>{meeting.title}</td>
                    <td>{fmtDate(meeting.date)}</td>
                    <td>{meeting.start}–{meeting.end}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid dashboard-sections">
        <section className="section card">
          <h2><Link to="/app/actions">Open actions</Link></h2>
          {open.length ? open.slice(0, 5).map((action) => (
            <div className="line" key={action.id}>
              <span>{action.title}</span>
              <small className={isOverdue(action) ? 'late' : ''}>{action.owner}, {fmtDate(action.due)}</small>
            </div>
          )) : <p className="empty">All actions are done.</p>}
        </section>

        <section className="section card">
          <h2><Link to="/app/decisions">Pending decisions</Link></h2>
          {waiting.length ? waiting.slice(0, 5).map((decision) => (
            <div className="line" key={decision.id}>
              <span>{decision.title}</span>
              <small>{decision.owner}</small>
            </div>
          )) : <p className="empty">No decisions waiting.</p>}
        </section>
      </div>
    </div>
  )
}
