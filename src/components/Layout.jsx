import { AnimatePresence, motion } from 'framer-motion'
import { Link, NavLink, useLocation, useOutlet } from 'react-router-dom'
import { modules } from '../modules.js'
import Icon from './Icon.jsx'
import { useBoard } from '../store/BoardStore.jsx'
export default function Layout() {
  const location = useLocation()
  const outlet = useOutlet()
  const { resetData } = useBoard()

  return (
    <div className="app">
      <a href="#main" className="skip">Skip to content</a>
      <motion.aside
        className="sidebar"
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link to="/" className="brand">Board<span>Room</span></Link>
        <nav aria-label="Modules">
          {modules.map((m, i) => (
            <motion.div
              key={m.path}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.06 }}
              whileHover={{ x: 4 }}
            >
              <NavLink to={m.path} end className={({ isActive }) => (isActive ? 'active' : '')}>
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="nav-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="nav-label"><Icon name={m.icon} size={17} />{m.title}</span>
                  </>
                )}
              </NavLink>
            </motion.div>
          ))}
        </nav>
        <button className="reset" onClick={() => { if (window.confirm('Reset all data back to the sample data?')) resetData() }}>Reset sample data</button>
        <Link to="/" className="home-link">← Back to home</Link>
      </motion.aside>

      <div className="app-main">
        <header className="topbar">BoardRoom</header>
        <main id="main" className="content" tabIndex={-1}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              className="route-wrap"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
