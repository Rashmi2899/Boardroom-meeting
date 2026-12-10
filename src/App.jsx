import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { modules } from './modules.js'
import Layout from './components/Layout.jsx'

const Landing = lazy(() => import('./pages/Landing.jsx'))
const ModulePage = lazy(() => import('./pages/ModulePage.jsx'))

export default function App() {
  return (
    <Suspense fallback={<div className="boot" role="status">Loading…</div>}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route element={<Layout />}>
          {modules.map((m) => (
            <Route key={m.path} path={m.path} element={<ModulePage {...m} />} />
          ))}
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
