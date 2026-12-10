import { Link } from 'react-router-dom'
import Reveal from '../../components/Reveal.jsx'
import { StatCard, StatGrid } from '../../components/ui.jsx'
import { useBoard } from '../../store/BoardStore.jsx'
import { byDateTime } from '../../utils/meetings.js'
import { fmtDate, todayISO } from '../../utils/time.js'
import { isOverdue, pct, tone } from '../../utils/status.js'

export default function Dashboard() {
  const { meetings, decisions, actions } = useBoard()
  const next = meetings.filter((m) => m.status === 'scheduled' && m.date >= todayISO()).sort(byDateTime)
  const open = actions.filter((a) => a.status !== 'done').sort((a, b) => a.due.localeCompare(b.due))
  const waiting = decisions.filter((d) => d.status === 'pending')
  const list = (title, to, rows, empty) => (
    <Reveal className="card">
      <h3><Link to={to}>{title}</Link></h3>
      {rows.length ? rows.slice(0, 5).map(([id, name, info, bad]) => (
        <div className="line" key={id}><span>{name}</span><small className={bad ? 'late' : ''}>{info}</small></div>
      )) : <p className="meta">{empty}</p>}
    </Reveal>
  )
  return (
    <div className="content">
      <StatGrid>
        <StatCard label="Upcoming meetings" value={next.length} tone="gold" />
        <StatCard label="Pending decisions" value={waiting.length} />
        <StatCard label="Open actions" value={open.length} />
        <StatCard label="Overdue actions" value={open.filter(isOverdue).length} tone="bad" />
      </StatGrid>
      <div className="cols">
        {list('Upcoming meetings', '/app/scheduling', next.map((m) => [m.id, m.title, `${fmtDate(m.date)}, ${m.start}`]), 'Nothing scheduled.')}
        {list('Open actions', '/app/actions', open.map((a) => [a.id, a.title, `${a.owner}, ${fmtDate(a.due)}`, isOverdue(a)]), 'All actions are done.')}
        {list('Pending decisions', '/app/decisions', waiting.map((d) => [d.id, d.title, d.owner]), 'No decisions waiting.')}
      </div>
    </div>
  )
}
