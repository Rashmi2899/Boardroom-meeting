import { lazy } from 'react'
export const modules = [
  { path: '/app', Page: lazy(() => import('./pages/modules/Dashboard.jsx')), title: 'Meeting Dashboard', icon: 'dashboard', blurb: 'Live overview of upcoming meetings, pending decisions and open actions.' },
  { path: '/app/scheduling', title: 'Meeting Scheduling', icon: 'calendar', blurb: 'Plan board meetings, invite members and avoid clashes.', Page: lazy(() => import('./pages/modules/Scheduling.jsx')) },
  { path: '/app/agenda', title: 'Agenda Management', icon: 'agenda', blurb: 'Build, order and share agenda items before the meeting.', Page: lazy(() => import('./pages/modules/Agenda.jsx')) },
  { path: '/app/minutes', Page: lazy(() => import('./pages/modules/Minutes.jsx')), title: 'Meeting Minutes', icon: 'minutes', blurb: 'Record discussions, attendance and approvals.' },
  { path: '/app/decisions', Page: lazy(() => import('./pages/modules/Decisions.jsx')), title: 'Decision Tracking', icon: 'decisions', blurb: 'Log resolutions, votes and their current status.' },
  { path: '/app/actions', Page: lazy(() => import('./pages/modules/Actions.jsx')), title: 'Action-Item Monitoring', icon: 'actions', blurb: 'Assign owners and deadlines, track done / pending / overdue.' },
  { path: '/app/reports', Page: lazy(() => import('./pages/modules/Reports.jsx')), title: 'Meeting Reports', icon: 'reports', blurb: 'Attendance, decision and completion analytics.' },
]
