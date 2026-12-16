import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { seed } from './seed.js'

const KEY = 'boardroom.v1'
const Ctx = createContext(null)
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3)

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw)
      if (s && Array.isArray(s.meetings) && Array.isArray(s.agenda)) return { ...seed(), ...s }
    }
  } catch { /* storage blocked or corrupted -> fall back to sample data */ }
  return seed()
}

function reducer(s, a) {
  switch (a.type) {
    case 'meeting/add': return { ...s, meetings: [...s.meetings, a.meeting] }
    case 'meeting/update': return { ...s, meetings: s.meetings.map((m) => (m.id === a.id ? { ...m, ...a.patch } : m)) }
    case 'meeting/delete': return { ...s, meetings: s.meetings.filter((m) => m.id !== a.id), agenda: s.agenda.filter((i) => i.meetingId !== a.id), minutes: s.minutes.filter((i) => i.meetingId !== a.id), decisions: s.decisions.filter((i) => i.meetingId !== a.id), actions: s.actions.filter((i) => i.meetingId !== a.id) }
    case 'agenda/add': return { ...s, agenda: [...s.agenda, a.item] }
    case 'agenda/update': return { ...s, agenda: s.agenda.map((i) => (i.id === a.id ? { ...i, ...a.patch } : i)) }
    case 'agenda/delete': return { ...s, agenda: s.agenda.filter((i) => i.id !== a.id) }
    case 'agenda/move': {
      const list = [...s.agenda]
      const idx = list.findIndex((i) => i.id === a.id)
      if (idx < 0) return s
      let j = idx + a.dir
      while (j >= 0 && j < list.length && list[j].meetingId !== list[idx].meetingId) j += a.dir
      if (j < 0 || j >= list.length) return s
      ;[list[idx], list[j]] = [list[j], list[idx]]
      return { ...s, agenda: list }
    }
    case 'item/save': return { ...s, [a.key]: s[a.key].some((i) => i.id === a.item.id) ? s[a.key].map((i) => (i.id === a.item.id ? a.item : i)) : [...s[a.key], a.item] }
    case 'item/delete': return { ...s, [a.key]: s[a.key].filter((i) => i.id !== a.id) }
    case 'item/status': return { ...s, [a.key]: s[a.key].map((i) => (i.id === a.id ? { ...i, status: a.status } : i)) }
    case 'reset': return seed()
    default: return s
  }
}

export function BoardProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  }, [state])

  const api = useMemo(() => ({
    addMeeting: (meeting) => { const id = uid(); dispatch({ type: 'meeting/add', meeting: { ...meeting, id } }); return id },
    updateMeeting: (id, patch) => dispatch({ type: 'meeting/update', id, patch }),
    deleteMeeting: (id) => dispatch({ type: 'meeting/delete', id }),
    addAgendaItem: (item) => dispatch({ type: 'agenda/add', item: { ...item, id: uid() } }),
    updateAgendaItem: (id, patch) => dispatch({ type: 'agenda/update', id, patch }),
    deleteAgendaItem: (id) => dispatch({ type: 'agenda/delete', id }),
    moveAgendaItem: (id, dir) => dispatch({ type: 'agenda/move', id, dir }),
    saveItem: (key, item) => dispatch({ type: 'item/save', key, item: { ...item, id: item.id || uid() } }),
    deleteItem: (key, id) => dispatch({ type: 'item/delete', key, id }),
    addDecision: (decision) => dispatch({ type: 'item/save', key: 'decisions', item: { ...decision, id: decision.id || uid() } }),
    setDecisionStatus: (id, status) => dispatch({ type: 'item/status', key: 'decisions', id, status }),
    addAction: (action) => dispatch({ type: 'item/save', key: 'actions', item: { ...action, id: action.id || uid(), status: 'pending' } }),
    setActionStatus: (id, status) => dispatch({ type: 'item/status', key: 'actions', id, status }),
    resetData: () => dispatch({ type: 'reset' }),
  }), [])

  return <Ctx.Provider value={{ ...state, ...api }}>{children}</Ctx.Provider>
}

export function useBoard() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useBoard must be used inside <BoardProvider>')
  return v
}
