import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Html } from '@react-three/drei'
import { useNavigate } from 'react-router-dom'
import { modules } from '../../modules.js'

const C = { cream: '#fffaf1', biscuit: '#e9d3ad', caramel: '#e8863a', choc: '#3b2417', gold: '#d4a24c' }

const Mat = ({ color }) => <meshStandardMaterial color={color} roughness={0.45} metalness={0.1} />

const Shapes = [
  () => (
    <group>
      {[0.3, 0.6, 0.9].map((h, i) => (
        <mesh key={i} position={[(i - 1) * 0.3, h / 2 - 0.3, 0]}>
          <boxGeometry args={[0.22, h, 0.22]} />
          <Mat color={i === 2 ? C.caramel : C.biscuit} />
        </mesh>
      ))}
    </group>
  ),
  () => (
    <group>
      <mesh><boxGeometry args={[0.9, 0.8, 0.12]} /><Mat color={C.cream} /></mesh>
      <mesh position={[0, 0.3, 0.07]}><boxGeometry args={[0.9, 0.22, 0.04]} /><Mat color={C.caramel} /></mesh>
    </group>
  ),
  () => (
    <group>
      <mesh><boxGeometry args={[0.7, 0.9, 0.1]} /><Mat color={C.cream} /></mesh>
      {[0.25, 0, -0.25].map((y) => (
        <mesh key={y} position={[0, y, 0.07]}><boxGeometry args={[0.5, 0.07, 0.03]} /><Mat color={C.biscuit} /></mesh>
      ))}
    </group>
  ),
  () => (
    <group>
      <mesh><boxGeometry args={[0.7, 0.9, 0.2]} /><Mat color={C.choc} /></mesh>
      <mesh position={[0.02, 0, 0.11]}><boxGeometry args={[0.6, 0.8, 0.02]} /><Mat color={C.cream} /></mesh>
    </group>
  ),
  () => (
    <group rotation={[0, 0, 0.5]}>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.25, 0]}><cylinderGeometry args={[0.16, 0.16, 0.5, 24]} /><Mat color={C.choc} /></mesh>
      <mesh position={[0, -0.1, 0]}><cylinderGeometry args={[0.05, 0.05, 0.8, 16]} /><Mat color={C.gold} /></mesh>
    </group>
  ),
  () => (
    <group>
      <mesh><boxGeometry args={[0.75, 0.95, 0.1]} /><Mat color={C.biscuit} /></mesh>
      {[0.25, 0, -0.25].map((y) => (
        <mesh key={y} position={[-0.2, y, 0.07]}><boxGeometry args={[0.12, 0.12, 0.04]} /><Mat color={C.caramel} /></mesh>
      ))}
    </group>
  ),
  () => (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[i * 0.04, i * 0.12 - 0.15, 0]} rotation={[-0.3, 0.2 * i, 0]}>
          <boxGeometry args={[0.8, 0.08, 0.6]} />
          <Mat color={i === 2 ? C.cream : C.biscuit} />
        </mesh>
      ))}
    </group>
  ),
]

function Item({ index, total, mod, radius, onHover }) {
  const navigate = useNavigate()
  const [hot, setHot] = useState(false)
  const Shape = Shapes[index % Shapes.length]
  const angle = (index / total) * Math.PI * 2

  return (
    <group position={[Math.cos(angle) * radius, 0.7, Math.sin(angle) * radius]}>
      <Float speed={2} floatIntensity={0.6} rotationIntensity={0.4}>
        <group
          scale={hot ? 1.35 : 1.1}
          onPointerOver={(event) => {
            event.stopPropagation()
            setHot(true)
            onHover(true)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            setHot(false)
            onHover(false)
            document.body.style.cursor = ''
          }}
          onClick={() => navigate(mod.path)}
        >
          <Shape />
        </group>
      </Float>
      {hot && (
        <Html center position={[0, 1.1, 0]} style={{ pointerEvents: 'none' }}>
          <div className="orbit-label">{mod.title}</div>
        </Html>
      )}
    </group>
  )
}

function Orbit() {
  const ref = useRef()
  const [paused, setPaused] = useState(false)
  const list = modules.slice(0, 7)

  useFrame((_, delta) => {
    if (!paused && ref.current) ref.current.rotation.y += delta * 0.22
  })

  return (
    <group ref={ref}>
      {list.map((module, index) => (
        <Item
          key={module.path}
          index={index}
          total={list.length}
          mod={module}
          radius={3.6}
          onHover={setPaused}
        />
      ))}
    </group>
  )
}

function Table() {
  return (
    <group>
      <mesh position={[0, -0.1, 0]}><cylinderGeometry args={[1.7, 1.7, 0.2, 64]} /><Mat color={C.biscuit} /></mesh>
      <mesh position={[0, -0.45, 0]}><cylinderGeometry args={[0.35, 0.6, 0.6, 32]} /><Mat color={C.choc} /></mesh>
      <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.7, 0.04, 16, 64]} /><Mat color={C.gold} /></mesh>
      <Float speed={1.5} floatIntensity={0.4}>
        <mesh position={[0, 0.6, 0]}><icosahedronGeometry args={[0.45, 1]} /><Mat color={C.caramel} /></mesh>
      </Float>
    </group>
  )
}

function Rig() {
  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.04
    camera.position.y += (3 + pointer.y * 0.6 - camera.position.y) * 0.04
    camera.lookAt(0, 0.2, 0)
  })
  return null
}

export default function HeroScene() {
  return (
    <Canvas camera={{ position: [0, 3, 9], fov: 45 }} dpr={[1, 1.75]}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 8, 5]} intensity={1.6} />
      <pointLight position={[-6, 3, -4]} intensity={0.8} color={C.caramel} />
      <Table />
      <Orbit />
      <Rig />
    </Canvas>
  )
}
