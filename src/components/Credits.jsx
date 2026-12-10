import { MODEL_FILES, useModelPack } from '../hooks/useModelPack.js'

const SRC = 'https://vinish.dev/free-3d-models/'
const LICENSE = 'https://creativecommons.org/licenses/by/4.0/'

// CC BY 4.0 requires attribution. Shown only for models that are actually installed.
export default function Credits() {
  const pack = useModelPack()
  const used = Object.keys(MODEL_FILES).filter((k) => pack[k])
  if (!used.length) return null
  return (
    <p className="credits">
      3D models:{' '}
      {used.map((k, i) => (
        <span key={k}>{i > 0 && ' · '}“{MODEL_FILES[k].title}” by <a href={SRC} target="_blank" rel="noreferrer">vinish.dev</a></span>
      ))}
      {' '}— <a href={LICENSE} target="_blank" rel="noreferrer">CC BY 4.0</a>
    </p>
  )
}
