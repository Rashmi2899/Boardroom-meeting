import { useEffect } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'

export const listVariants = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }
export const itemVariants = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } } }
export const spring = { type: 'spring', stiffness: 380, damping: 34 }

function CountUp({ value }) {
  const mv = useMotionValue(0)
  const text = useTransform(mv, (v) => Math.round(v))
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.8, ease: 'easeOut' })
    return () => c.stop()
  }, [value, mv])
  return <motion.span>{text}</motion.span>
}

export function StatGrid({ children }) {
  return <motion.div className="stats" variants={listVariants} initial="hidden" animate="show">{children}</motion.div>
}

export function StatCard({ label, value, suffix = '', hint, tone = '' }) {
  return (
    <motion.div className={'stat ' + tone} variants={itemVariants} whileHover={{ y: -4 }} transition={spring}>
      <span className="stat-label">{label}</span>
      <strong><CountUp value={value} />{suffix}</strong>
      {hint && <small>{hint}</small>}
    </motion.div>
  )
}

export function Avatars({ names, max = 4 }) {
  const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  return (
    <div className="avatars" title={names.join(', ')}>
      {names.slice(0, max).map((n) => <span key={n}>{initials(n)}</span>)}
      {names.length > max && <span className="more">+{names.length - max}</span>}
    </div>
  )
}
