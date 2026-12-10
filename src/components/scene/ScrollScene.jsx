import { Suspense, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { colors } from '../../theme.js'
import { useModelPack, MODEL_FILES } from '../../hooks/useModelPack.js'
import { Chair, Display, Fallback, Glb, TableBase, TableTop, YAW } from './parts.jsx'

const clamp01 = (v) => THREE.MathUtils.clamp(v, 0, 1)
const seg = (p, a, b) => clamp01((p - a) / (b - a))
const ease = (t) => t * t * (3 - 2 * t)

// phases of the scroll (0 -> 1)
const EXPLODE = [0.12, 0.55]
const DOLLY = [0.72, 1]

/** Wraps one piece: it sits at `home`, then flies by `offset` (and tumbles by `spin`) as the explosion grows. */
function Part({ smooth, home, rotY = 0, offset, spin = [0, 0, 0], children }) {
  const g = useRef()
  useFrame(() => {
    const e = ease(seg(smooth.current, EXPLODE[0], EXPLODE[1]))
    g.current.position.set(home[0] + offset[0] * e, home[1] + offset[1] * e, home[2] + offset[2] * e)
    g.current.rotation.set(spin[0] * e, rotY + spin[1] * e, spin[2] * e)
  })
  return <group ref={g} position={home} rotation={[0, rotY, 0]}>{children}</group>
}

function Rig({ smooth }) {
  const { camera, size } = useThree()
  const look = useRef(new THREE.Vector3())
  useFrame((state) => {
    const p = smooth.current
    const e = ease(seg(p, EXPLODE[0], EXPLODE[1]))
    const d = ease(seg(p, DOLLY[0], DOLLY[1]))
    const swing = (0.55 + p * 0.8 + Math.sin(state.clock.elapsedTime * 0.25) * 0.05) * (1 - d)
    const R = 9.2 + 3.4 * e - 10.6 * d
    const H = 4.2 + 2.2 * e - 4.4 * d
    camera.position.set(Math.sin(swing) * R, H, Math.cos(swing) * R)
    // raise the scene a little while the module cards sit at the bottom
    look.current.set(0, 0.9 + 1.4 * d - 1.6 * e * (1 - d), -6 * d)
    camera.lookAt(look.current)
    // full-screen canvas: slide the scene right while text is on the left (desktop only), centre it during the explosion
    const shift = size.width > 800 ? size.width * (0.2 * (1 - e) + 0.14 * d) : 0
    camera.setViewOffset(size.width, size.height, -shift, 0, size.width, size.height)
  })
  return null
}

function Choreography({ progress, pack }) {
  const smooth = useRef(0)
  useFrame((_, dt) => { smooth.current = THREE.MathUtils.damp(smooth.current, progress.current, 3.5, dt) })

  const chairs = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8
    const s = i % 2 ? 1 : -1
    return {
      home: [Math.cos(a) * 2.5, 0, Math.sin(a) * 2.5],
      rotY: Math.atan2(-Math.cos(a), -Math.sin(a)), // face the table
      offset: [Math.cos(a) * 4.2, 1.2 + (i % 3) * 0.5, Math.sin(a) * 4.2],
      spin: [0.7 * s, 1.5 * s, 0.4 * -s],
    }
  })

  const chairNode = pack.chair
    ? <Fallback fallback={<Chair />}><Glb url={MODEL_FILES.chair.url} size={1.15} mode="y" /></Fallback>
    : <Chair />

  return (
    <>
      <Rig smooth={smooth} />

      {pack.table ? (
        <Fallback fallback={<TableFallback smooth={smooth} />}>
          <Part smooth={smooth} home={[0, 0, 0]} rotY={YAW.table} offset={[0, 1.6, 0]} spin={[0, 0.8, 0]}>
            <Glb url={MODEL_FILES.table.url} size={3.5} mode="xz" />
          </Part>
        </Fallback>
      ) : <TableFallback smooth={smooth} />}

      {chairs.map((c, i) => (
        <Part key={i} smooth={smooth} home={c.home} rotY={c.rotY + YAW.chair} offset={c.offset} spin={c.spin}>
          {chairNode}
        </Part>
      ))}

      <Part smooth={smooth} home={[0, 0, -3.5]} rotY={YAW.display} offset={[0, 0.8, -2.4]} spin={[0, 0, 0.06]}>
        {pack.display
          ? <Fallback fallback={<Display />}><Glb url={MODEL_FILES.display.url} size={2.6} mode="max" /></Fallback>
          : <Display />}
      </Part>
    </>
  )
}

// built-in table = two parts that separate (top lifts, base stays)
function TableFallback({ smooth }) {
  return (
    <>
      <Part smooth={smooth} home={[0, 0, 0]} offset={[0, 1.8, 0]} spin={[0, 0.9, 0]}><TableTop /></Part>
      <Part smooth={smooth} home={[0, 0, 0]} offset={[0, -0.0, 0]}><TableBase /></Part>
    </>
  )
}

export default function ScrollScene({ progress, active = true, reduced = false }) {
  const pack = useModelPack()
  return (
    <div className="stage-canvas" role="img" aria-label="3D boardroom: a round table, chairs and a video display that fly apart as you scroll">
      <Canvas
        frameloop={!active ? 'never' : reduced ? 'demand' : 'always'}
        dpr={[1, 1.75]}
        camera={{ position: [4.8, 4.2, 7.8], fov: 42 }}
        gl={{ alpha: true, antialias: true }}
      >
        <fog attach="fog" args={[colors.navy, 14, 30]} />
        <hemisphereLight args={['#b8c8ff', '#0b1020', 1.0]} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 9, 6]} intensity={2.4} />
        <pointLight position={[-5, 3, -2]} intensity={30} color={colors.gold} />
        <pointLight position={[0, 4, -6]} intensity={14} color="#6f8cff" />

        {/* floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <circleGeometry args={[8, 64]} />
          <meshStandardMaterial color="#10183a" roughness={0.85} metalness={0.2} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
          <ringGeometry args={[5.2, 5.25, 96]} />
          <meshBasicMaterial color={colors.gold} transparent opacity={0.55} />
        </mesh>
        <ContactShadows position={[0, 0.01, 0]} opacity={0.55} blur={2.6} scale={14} far={4} resolution={512} />

        <Suspense fallback={null}>
          {pack.ready && <Choreography progress={progress} pack={pack} />}
        </Suspense>
      </Canvas>
    </div>
  )
}
