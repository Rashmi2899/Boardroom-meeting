import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import HeroScene from '../components/scene/HeroScene.jsx'
import Credits from '../components/Credits.jsx'
import Reveal from '../components/Reveal.jsx'
import { modules } from '../modules.js'

const steps = [
  ['Plan', 'Schedule the meeting and build the agenda.'],
  ['Decide', 'Record minutes and decisions during the meeting.'],
  ['Follow up', 'Assign actions and track them in reports.'],
]

export default function Landing() {
  useEffect(() => { document.title = 'BoardRoom — Meeting & Board Decision Management' }, [])

  return (
    <div className="landing">
      <header className="landing-nav">
        <Link to="/" className="brand">BoardRoom 3D</Link>
        <nav aria-label="Primary">
          <a href="#modules">Modules</a>
          <a href="#how">How it works</a>
          <Link to="/app" className="btn gold">Open app</Link>
        </nav>
      </header>

      <section className="hero">
        <HeroScene />
        <div className="hero-copy">
          <motion.span className="eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            Board meeting management
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6 }}>
            Every meeting. Every decision. Every action.
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }}>
            Schedule, record and track your board&apos;s work in one place.
          </motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.6 }}>
            <Link to="/app" className="btn">Get started</Link>
            <a href="#modules" className="btn btn-ghost">See modules</a>
          </motion.div>
        </div>
      </section>

      <section id="modules" className="l-section">
        <Reveal><h2>Seven modules, one workflow</h2></Reveal>
        <Reveal delay={0.08}><p className="sub">From scheduling to final reports.</p></Reveal>
        <div className="grid">
          {modules.map((module, index) => (
            <Reveal key={module.path} delay={index * 0.07}>
              <Link to={module.path} className="card module-card">
                <span className="num">0{index + 1}</span>
                <h3>{module.title}</h3>
                <p>{module.blurb}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="how" className="l-section">
        <Reveal><h2>How it works</h2></Reveal>
        <Reveal delay={0.08}><p className="sub">Three steps from invite to outcome.</p></Reveal>
        <div className="steps">
          {steps.map(([title, description], index) => (
            <Reveal key={title} delay={index * 0.1}>
              <div className="card step">
                <div className="n">{index + 1}</div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <footer className="l-footer">
        <div>© {new Date().getFullYear()} BoardRoom 3D</div>
        <Credits />
      </footer>
    </div>
  )
}
