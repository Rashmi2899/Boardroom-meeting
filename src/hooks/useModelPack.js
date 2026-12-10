import { useEffect, useState } from 'react'

const base = import.meta.env.BASE_URL
// Drop the real .glb files into /public/models with exactly these names (see README).
export const MODEL_FILES = {
  table: { url: `${base}models/round-meeting-table.glb`, title: 'Round Meeting Table' },
  chair: { url: `${base}models/conference-chair.glb`, title: 'Conference Chair' },
  display: { url: `${base}models/video-conference-display.glb`, title: 'Video Conference Display' },
}

// A dev server answers missing files with index.html (status 200), so also check the content type.
const probes = new Map()
const probe = (url) => {
  if (!probes.has(url)) {
    probes.set(url, fetch(url, { method: 'HEAD' })
      .then((r) => r.ok && !(r.headers.get('content-type') || '').includes('text/html'))
      .catch(() => false))
  }
  return probes.get(url)
}

// -> { ready, table, chair, display }  (true = real .glb file is present)
export function useModelPack() {
  const [pack, setPack] = useState({ ready: false, table: false, chair: false, display: false })
  useEffect(() => {
    let off = false
    const keys = Object.keys(MODEL_FILES)
    Promise.all(keys.map((k) => probe(MODEL_FILES[k].url))).then((res) => {
      if (!off) setPack({ ready: true, ...Object.fromEntries(keys.map((k, i) => [k, res[i]])) })
    })
    return () => { off = true }
  }, [])
  return pack
}
