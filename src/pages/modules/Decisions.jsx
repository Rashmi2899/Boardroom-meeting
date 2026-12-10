import Register from '../../components/Register.jsx'

export default function Decisions() {
  return <div className="content"><Register name="decisions" noun="decision" statuses={['pending', 'approved', 'rejected', 'deferred']}
    fields={[{ key: 'votesFor', label: 'Votes for', type: 'number' }, { key: 'votesAgainst', label: 'Votes against', type: 'number' }]}
    blank={{ meetingId: '', title: '', owner: '', votesFor: 0, votesAgainst: 0, status: 'pending' }} /></div>
}
