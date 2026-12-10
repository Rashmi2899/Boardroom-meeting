import Register from '../../components/Register.jsx'
import { isOverdue } from '../../utils/status.js'

export default function Actions() {
  return <div className="content"><Register name="actions" noun="action" statuses={['pending', 'done']}
    statusOf={(a) => (isOverdue(a) ? 'overdue' : a.status)}
    fields={[{ key: 'due', label: 'Due date', type: 'date' }]}
    blank={{ meetingId: '', title: '', owner: '', due: '', status: 'pending' }} /></div>
}
