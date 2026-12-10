import { motion } from 'framer-motion'
import Reveal from '../../components/Reveal.jsx'
import { StatCard, StatGrid } from '../../components/ui.jsx'
import { useBoard } from '../../store/BoardStore.jsx'
import { byDateTime } from '../../utils/meetings.js'
import { fmtDate, todayISO } from '../../utils/time.js'
import { isOverdue, pct, tone } from '../../utils/status.js'

function Bar({ label, value }) {
  return (
    <div className="bar">
      <div className="line"><span>{label}</span><small>{value}%</small></div>
      <div className="track"><motion.i initial={{ width: 0 }} whileInView={{ width: value + '%' }} viewport={{ once: true }} transition={{ duration: 0.8 }} /></div>
    </div>
  )
}

export default function Reports() {
  const { meetings, minutes, decisions, actions } = useBoard()
  const sorted = [...meetings].sort(byDateTime)
  const attendance = (m) => { const n = minutes.find((x) => x.meetingId === m.id); return n ? pct(n.present.filter((p) => m.attendees.includes(p)).length, m.attendees.length) : null }
  const owners = [...new Set(actions.map((a) => a.owner))]
  const csv = () => {
    const cell = (v) => '"' + String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"'
    const rows = [['Meeting', 'Date', 'Attendance %', 'Decisions', 'Actions', 'Done'], ...sorted.map((m) => { const a = actions.filter((x) => x.meetingId === m.id); return [m.title, m.date, attendance(m) ?? '', decisions.filter((d) => d.meetingId === m.id).length, a.length, a.filter((x) => x.status === 'done').length] })]
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }))
    Object.assign(document.createElement('a'), { href: url, download: 'meeting-report.csv' }).click()
    URL.revokeObjectURL(url)
  }
  return (
    <div className="content">
      <div className="row no-print"><button className="btn gold" onClick={csv}>Download CSV</button><button className="btn" onClick={() => window.print()}>Print or save PDF</button></div>
      <StatGrid>
        <StatCard label="Meetings" value={meetings.length} tone="gold" />
        <StatCard label="Decisions approved" value={decisions.filter((d) => d.status === 'approved').length} />
        <StatCard label="Action completion" value={pct(actions.filter((a) => a.status === 'done').length, actions.length)} suffix="%" tone="ok" />
        <StatCard label="Overdue" value={actions.filter(isOverdue).length} tone="bad" />
      </StatGrid>
      <div className="cols">
        <Reveal className="card"><h3>Attendance by meeting</h3>{sorted.filter((m) => attendance(m) !== null).map((m) => <Bar key={m.id} label={m.title} value={attendance(m)} />)}</Reveal>
        <Reveal className="card"><h3>Completion by owner</h3>{owners.map((o) => { const a = actions.filter((x) => x.owner === o); return <Bar key={o} label={o} value={pct(a.filter((x) => x.status === 'done').length, a.length)} /> })}</Reveal>
      </div>
    </div>
  )
}
