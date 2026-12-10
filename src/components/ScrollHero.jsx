import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import ScrollScene from './scene/ScrollScene.jsx'
import { useInView, usePrefersReducedMotion } from '../hooks/useStageHooks.js'
import { useBoard } from '../store/BoardStore.jsx'
import { modules } from '../modules.js'
import { byDateTime } from '../utils/meetings.js'
import { fmtDate, todayISO } from '../utils/time.js'

const words = ['Run', 'every', 'board', 'meeting', 'with', 'clarity.']
const container = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.25 } } }
const word = {
  hidden: { opacity: 0, y: 30, rotateX: -40 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}
const fadeUp = (delay) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.6 } })

// Live numbers from the same store the app uses (updates instantly when data changes)
function useLiveStats() {
  const { meetings, agenda } = useBoard()
  const today = todayISO()
  const upcoming = meetings.filter((m) => m.status === 'scheduled' && m.date >= today).sort(byDateTime)
  const next = upcoming[0]
  return {
    '/app': `${upcoming.length} upcoming meeting${upcoming.length === 1 ? '' : 's'}`,
    '/app/scheduling': next ? `Next: ${next.title} · ${fmtDate(next.date)}` : 'No meetings scheduled',
    '/app/agenda': `${agenda.length} agenda items in ${meetings.length} meetings`,
  }
}

function CardBody({ m, i, stat }) {
  return (
    <Link className="mcard2" to={m.path}>
      <span className="mnum">0{i + 1}</span>
      <h3>{m.title}</h3>
      <p>{m.blurb}</p>
      {stat && <span className="live"><i />{stat}</span>}
    </Link>
  )
}

function ModuleCard({ m, i, p, stat }) {
  const a = 0.3 + i * 0.025
  const opacity = useTransform(p, [a, a + 0.07, 0.6, 0.68], [0, 1, 1, 0])
  const y = useTransform(p, [a, a + 0.07], [40, 0])
  return (
    <motion.li style={{ opacity, y }}>
      <CardBody m={m} i={i} stat={stat} />
    </motion.li>
  )
}

export default function ScrollHero() {
  const ref = useRef(null)
  const progress = useRef(0)
  const inView = useInView(ref)
  const reduced = usePrefersReducedMotion()
  const stats = useLiveStats()

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(p, 'change', (v) => { progress.current = reduced ? 0 : v })

  const o1 = useTransform(p, [0, 0.1, 0.2], [1, 1, 0])
  const y1 = useTransform(p, [0, 0.2], [0, -40])
  const oHead = useTransform(p, [0.26, 0.34, 0.62, 0.7], [0, 1, 1, 0])
  const o3 = useTransform(p, [0.78, 0.86, 1], [0, 1, 1])
  const shade = useTransform(p, [0, 0.15, 0.3, 0.75, 0.85], [1, 1, 0, 0, 1])
  const hint = useTransform(p, [0, 0.06], [1, 0])
  const pe1 = useTransform(p, (v) => (v < 0.15 ? 'auto' : 'none'))
  const peM = useTransform(p, (v) => (v > 0.36 && v < 0.65 ? 'auto' : 'none'))
  const pe3 = useTransform(p, (v) => (v > 0.84 ? 'auto' : 'none'))

  return (
    <>
      <section ref={ref} className={'scrollhero' + (reduced ? ' static' : '')} aria-label="Overview">
        <div className="sticky">
          <div className="sc-canvas">
            <ScrollScene progress={progress} active={inView} reduced={reduced} />
          </div>
          <motion.div className="sc-shade" style={{ opacity: shade }} />

          {/* 1. intro */}
          <motion.div className="sc-copy" style={{ opacity: o1, y: y1, pointerEvents: pe1 }}>
            <motion.span className="eyebrow" {...fadeUp(0.1)}>Corporate governance, simplified</motion.span>
            <motion.h1 variants={container} initial="hidden" animate="show" style={{ perspective: 600 }}>
              {words.map((w, i) => (
                <motion.span key={i} variants={word} className={'w' + (w === 'clarity.' ? ' em' : '')}>{w}</motion.span>
              ))}
            </motion.h1>
            <motion.p {...fadeUp(0.9)}>
              Schedule meetings, build agendas, capture minutes, track decisions and follow every action item in one professional workspace.
            </motion.p>
            <motion.div className="row" {...fadeUp(1.1)}>
              <Link className="btn gold big" to="/app">Get started</Link>
              <a className="btn big" href="#workflow">See how it works</a>
            </motion.div>
          </motion.div>

          {/* 2. explosion -> the 7 modules with live data */}
          <motion.div className="sc-modules sc-extra" style={{ pointerEvents: peM }}>
            <motion.div className="sc-head" style={{ opacity: oHead }}>
              <h2>Everything a board needs</h2>
              <p>Seven connected modules, one source of truth.</p>
            </motion.div>
            <ul className="mgrid2">
              {modules.map((m, i) => <ModuleCard key={m.path} m={m} i={i} p={p} stat={stats[m.path]} />)}
            </ul>
          </motion.div>

          {/* 3. closing */}
          <motion.div className="sc-copy sc-extra" style={{ opacity: o3, pointerEvents: pe3 }}>
            <span className="eyebrow">Nothing slips</span>
            <h2>Every decision has an owner.</h2>
            <p>Every action has a deadline. Walk into the next board meeting knowing exactly where things stand.</p>
            <div className="row"><Link className="btn gold big" to="/app">Open BoardRoom</Link></div>
          </motion.div>

          <motion.div className="sc-hint sc-extra" style={{ opacity: hint }} aria-hidden="true">Scroll to explore ↓</motion.div>
        </div>
      </section>

      {/* reduced-motion users get a normal grid instead of the scroll show */}
      {reduced && (
        <section id="modules" className="lsection">
          <h2>Everything a board needs</h2>
          <p className="lsub">Seven connected modules, one source of truth.</p>
          <ul className="mgrid2 plain">
            {modules.map((m, i) => <li key={m.path}><CardBody m={m} i={i} stat={stats[m.path]} /></li>)}
          </ul>
        </section>
      )}
    </>
  )
}