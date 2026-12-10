import { Component, useEffect, useMemo, useState } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { colors } from '../../theme.js'

/* ---------- real .glb loader: auto-scales and centres any model ---------- */
// If a model faces the wrong way, change its yaw here (radians, e.g. Math.PI to turn around).
export const YAW = { table: 0, chair: 0, display: 0 }

export function Glb({ url, size, mode = 'max' }) {
  const { scene } = useGLTF(url)
  const obj = useMemo(() => {
    const clone = scene.clone(true)
    const box = new THREE.Box3().setFromObject(clone)
    const sz = box.getSize(new THREE.Vector3())
    const ctr = box.getCenter(new THREE.Vector3())
    const ref = mode === 'xz' ? Math.max(sz.x, sz.z) : mode === 'y' ? sz.y : Math.max(sz.x, sz.y, sz.z)
    clone.position.set(-ctr.x, -box.min.y, -ctr.z) // feet on the floor, centred
    const wrap = new THREE.Group()
    wrap.add(clone)
    wrap.scale.setScalar(size / (ref || 1))
    return wrap
  }, [scene, size, mode])
  return <primitive object={obj} />
}

// If a .glb fails to load or parse, quietly show the built-in model instead.
export class Fallback extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

/* ---------- built-in placeholder models (used until real .glb files exist) ---------- */
export function TableTop() {
  return (
    <group>
      <mesh position={[0, 0.78, 0]}>
        <cylinderGeometry args={[1.75, 1.75, 0.1, 64]} />
        <meshStandardMaterial color={colors.slate} metalness={0.35} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.84, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.75, 0.035, 16, 96]} />
        <meshStandardMaterial color={colors.gold} metalness={1} roughness={0.25} />
      </mesh>
    </group>
  )
}
export function TableBase() {
  return (
    <group>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.3, 0.55, 0.75, 32]} />
        <meshStandardMaterial color={colors.gold} metalness={1} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.9, 0.9, 0.06, 48]} />
        <meshStandardMaterial color={colors.ink} metalness={0.6} roughness={0.35} />
      </mesh>
    </group>
  )
}

export function Chair() {
  return (
    <group>
      <mesh position={[0, 0.5, 0]}><boxGeometry args={[0.56, 0.09, 0.56]} /><meshStandardMaterial color={colors.slate} roughness={0.55} /></mesh>
      <mesh position={[0, 0.88, -0.25]}><boxGeometry args={[0.56, 0.62, 0.08]} /><meshStandardMaterial color={colors.ink} roughness={0.5} metalness={0.2} /></mesh>
      <mesh position={[0, 0.96, -0.205]}><boxGeometry args={[0.4, 0.03, 0.01]} /><meshStandardMaterial color={colors.gold} metalness={1} roughness={0.3} /></mesh>
      <mesh position={[0, 0.27, 0]}><cylinderGeometry args={[0.04, 0.04, 0.46, 12]} /><meshStandardMaterial color={colors.mist} metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.3, 0.3, 0.05, 5]} /><meshStandardMaterial color={colors.mist} metalness={0.8} roughness={0.3} /></mesh>
    </group>
  )
}

function makeScreenTexture(photo) {
  const c = document.createElement('canvas')
  c.width = 1024; c.height = 576
  const g = c.getContext('2d')
  if (photo) {
    // real meeting photo, cropped to fill the screen ("cover")
    const r = Math.max(1024 / photo.width, 576 / photo.height)
    const w = photo.width * r, h = photo.height * r
    g.drawImage(photo, (1024 - w) / 2, (576 - h) / 2, w, h)
    g.fillStyle = '#0b1020cc'; g.fillRect(0, 0, 1024, 96)
    g.fillStyle = colors.gold; g.font = '700 38px system-ui, sans-serif'; g.fillText('Q4 BOARD REVIEW', 40, 62)
    g.fillStyle = '#e5484d'; g.beginPath(); g.arc(900, 48, 10, 0, Math.PI * 2); g.fill()
    g.fillStyle = '#ffffff'; g.font = '700 26px system-ui, sans-serif'; g.fillText('LIVE', 920, 58)
  } else {
    const bg = g.createLinearGradient(0, 0, 1024, 576)
    bg.addColorStop(0, '#1a2858'); bg.addColorStop(1, '#0b1020')
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 576)
    g.fillStyle = colors.gold; g.font = '700 42px system-ui, sans-serif'; g.fillText('Q4 BOARD REVIEW', 48, 86)
    g.fillStyle = '#8a93b2'; g.font = '24px system-ui, sans-serif'; g.fillText('4 agenda items · 110 min · Live', 48, 126)
    for (let i = 0; i < 4; i++) {
      const x = 48 + i * 236
      g.fillStyle = '#1a2447'; g.strokeStyle = i === 0 ? colors.gold : '#25325e'; g.lineWidth = 3
      g.beginPath(); (g.roundRect ? g.roundRect(x, 160, 216, 150, 14) : g.rect(x, 160, 216, 150)); g.fill(); g.stroke()
      g.fillStyle = i === 0 ? colors.gold : colors.slate
      g.beginPath(); g.arc(x + 108, 220, 30, 0, Math.PI * 2); g.fill()
      g.fillStyle = '#e8eaf2'; g.fillRect(x + 48, 275, 120, 10)
    }
    ;['Call to order', 'Q4 financial results', 'Expansion proposal', 'Any other business'].forEach((t, i) => {
      g.fillStyle = colors.gold; g.beginPath(); g.arc(60, 372 + i * 48, 8, 0, Math.PI * 2); g.fill()
      g.fillStyle = '#e8eaf2'; g.font = '28px system-ui, sans-serif'; g.fillText(t, 84, 382 + i * 48)
    })
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

// Put your photo at public/images/meeting.jpg. If it is missing, the built-in agenda screen is used.
export function Display() {
  const [photo, setPhoto] = useState(null)
  useEffect(() => {
    const img = new Image()
    img.onload = () => setPhoto(img)
    img.src = `${import.meta.env.BASE_URL}images/meeting.jpg`
  }, [])
  const tex = useMemo(() => makeScreenTexture(photo), [photo])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <group>
      <mesh position={[0, 0.03, 0]}><boxGeometry args={[1.1, 0.06, 0.65]} /><meshStandardMaterial color={colors.ink} metalness={0.6} roughness={0.35} /></mesh>
      <mesh position={[0, 0.6, -0.05]}><cylinderGeometry args={[0.05, 0.05, 1.1, 16]} /><meshStandardMaterial color={colors.mist} metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[0, 1.65, 0]}><boxGeometry args={[2.7, 1.55, 0.1]} /><meshStandardMaterial color={colors.ink} metalness={0.7} roughness={0.3} /></mesh>
      <mesh position={[0, 1.65, 0.056]}>
        <planeGeometry args={[2.52, 1.4175]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  )
}