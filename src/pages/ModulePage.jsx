import { Suspense, useEffect } from 'react'
import { motion } from 'framer-motion'
import Icon from '../components/Icon.jsx'
export default function ModulePage({ title, blurb, icon, Page }) {
  useEffect(() => { document.title = `${title} · BoardRoom` }, [title])
  return (
    <div className="screen">
      <motion.header className="ph" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <span className="ph-icon"><Icon name={icon} size={24} /></span>
        <div>
          <h1>{title}</h1>
          <p>{blurb}</p>
        </div>
      </motion.header>
      {Page ? (
        <Suspense fallback={<div className="content" role="status">Loading…</div>}><Page /></Suspense>
      ) : (
        <div className="content"><div className="empty">This module is being built next. Check back soon.</div></div>
      )}
    </div>
  )
}
