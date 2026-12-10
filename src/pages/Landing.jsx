import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import ScrollHero from '../components/ScrollHero.jsx'
import Credits from '../components/Credits.jsx'
import Reveal from '../components/Reveal.jsx'
import { modules } from '../modules.js'

const steps = [
  ['Schedule', 'Set the date, room and invite board members.'],
  ['Agenda', 'Build a time-boxed agenda before the meeting.'],
  ['Minutes', 'Record attendance, discussion and approvals.'],
  ['Decide', 'Log every resolution with its vote result.'],
  ['Act', 'Assign owners and deadlines to action items.'],
  ['Report', 'Track completion and share reports.'],
]

export default function Landing() {
  useEffect(() => { document.title = 'BoardRoom — Meeting & Board Decision Management' }, [])
  return (
    <div className="landing">
      <motion.div className="blob b1" animate={{ x: [0, 80, -40, 0], y: [0, 60, 20, 0] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div className="blob b2" animate={{ x: [0, -70, 30, 0], y: [0, -50, 40, 0] }} transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }} />

      <motion.header className="lnav" initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}>
        <div className="brand static">Board<span>Room</span></div>
        <nav className="lnav-links" aria-label="Primary">
          <a href="#modules">Modules</a>
          <a href="#workflow">Workflow</a>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}>
            <Link className="btn gold" to="/app">Open app</Link>
          </motion.div>
        </nav>
      </motion.header>

      <ScrollHero />

      <section id="modules" className="lsection">
        <Reveal><h2>Everything a board needs</h2></Reveal>
        <Reveal delay={0.1}><p className="lsub">Seven connected modules, one source of truth.</p></Reveal>
        <div className="mgrid">
          {modules.map((m, i) => (
            <motion.div
              className="mcard"
              key={m.path}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: (i % 4) * 0.08, duration: 0.55 }}
              whileHover={{ y: -8, scale: 1.02 }}
            >
              <span className="mnum">0{i + 1}</span>
              <h3>{m.title}</h3>
              <p>{m.blurb}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="workflow" className="lsection">
        <Reveal><h2>From meeting to outcome</h2></Reveal>
        <Reveal delay={0.1}><p className="lsub">Every meeting follows the same traceable path.</p></Reveal>
        <div className="steps">
          <motion.div
            className="steps-line"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
          />
          {steps.map(([t, d], i) => (
            <motion.div
              className="step"
              key={t}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
            >
              <motion.div
                className="dot"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 + 0.1, type: 'spring', stiffness: 260, damping: 16 }}
                whileHover={{ scale: 1.15 }}
              >
                {i + 1}
              </motion.div>
              <h4>{t}</h4>
              <p>{d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="lcta">
        <Reveal><h2>Ready to run your next board meeting?</h2></Reveal>
        <Reveal delay={0.15}>
          <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.96 }} style={{ display: 'inline-block' }}>
            <Link className="btn gold big" to="/app">Open BoardRoom</Link>
          </motion.div>
        </Reveal>
      </section>

      <footer className="lfoot">
        <div>© {new Date().getFullYear()} BoardRoom — Meeting &amp; Board Decision Management</div>
        <Credits />
      </footer>
    </div>
  )
}
