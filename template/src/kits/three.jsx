// 3D kit: a three.js scene whose camera and objects are moved by the scene clock.
//
//   <Space shots={[{ t: 0, pos: [6, 4, 8] }, { t: 4, pos: [0, 2, 6], look: [0, 0.5, 0] }]}>
//     <Move at={[0, 1, 0]} spin={0.4} bob={0.1}><Model src="/models/thing.glb" height={2} /></Move>
//   </Space>
//
// The shapes in the demo scene are plain geometry so it runs with no files. For your own
// models, put a .glb in public/ and use <Model>.

import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Box3, Vector3 } from 'three'
import { tokens } from '../theme'
import { sceneTime, track } from '../engine/clock'
import { meshopt } from './models'

// Moves the camera through `shots`, easing between them.
function Rig({ shots }) {
  const pos = useMemo(() => shots.map((s) => [s.t, s.pos]), [shots])
  const look = useMemo(() => shots.map((s) => [s.t, s.look ?? [0, 0, 0]]), [shots])
  useFrame(({ camera }) => {
    const t = sceneTime()
    camera.position.set(...track(t, pos))
    camera.lookAt(...track(t, look))
  })
  return null
}

// The 3D stage. It is transparent, so the scene's own background shows through, and
// lit from the active style: a key light plus the style's two data colours as rims.
//   shots  [{ t, pos: [x, y, z], look: [x, y, z] }, …] — camera positions over time
//   haze   distance fog, in the colour of `background`; 0 turns it off
export function Space({ shots, haze = 0.035, background = tokens.bg.primary, fov = 38, children }) {
  // Measured at once: the default waits 50 ms, which leaves the first frames of a scene empty.
  return (
    <div data-bleed style={{ position: 'absolute', inset: 0 }}>
      <Canvas resize={{ offsetSize: true, scroll: false, debounce: 0 }} dpr={[1, 2]} camera={{ position: shots[0].pos, fov }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}>
        {haze > 0 && <fogExp2 attach="fog" args={[background, haze]} />}
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 7, 5]} intensity={2.2} />
        <pointLight position={[-5, 2.5, -2]} intensity={40} color={tokens.data.afterBar} />
        <pointLight position={[5, 1, 3]} intensity={25} color={tokens.data.beforeBar} />
        <Rig shots={shots} />
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </div>
  )
}

// A group moved by the clock. Give keyframes for what changes, a fixed value for what
// does not:
//   at     [x, y, z] resting place          pos    [[t, [x, y, z]], …] keyframes instead
//   scale  [[t, n], …] — 0 → 1 pops it in   rot    [[t, [x, y, z]], …]
//   spin   radians a second around y        bob    how far it floats up and down
export function Move({ at = [0, 0, 0], pos, rot, scale, spin = 0, bob = 0, phase = 0, children }) {
  const ref = useRef()
  useFrame(() => {
    const t = sceneTime()
    const g = ref.current
    const [x, y, z] = pos ? track(t, pos) : at
    g.position.set(x, y + Math.sin(t * 1.4 + phase) * bob, z)
    const [rx, ry, rz] = rot ? track(t, rot) : [0, 0, 0]
    g.rotation.set(rx, ry + spin * t, rz)
    if (scale) g.scale.setScalar(Math.max(0.0001, track(t, scale)))
  })
  return <group ref={ref}>{children}</group>
}

// A .glb model from public/, scaled to `height` and stood on the ground at the origin.
// Large exports load far faster compressed: npx @gltf-transform/cli optimize in.glb out.glb
// preloadModel(src) from ./models starts the download before the scene is on screen.
export function Model({ src, height = 2 }) {
  const gltf = useLoader(GLTFLoader, src, meshopt)
  const fit = useMemo(() => {
    const box = new Box3().setFromObject(gltf.scene)
    const size = box.getSize(new Vector3())
    const centre = box.getCenter(new Vector3())
    const k = height / size.y
    return { k, offset: [-centre.x * k, -box.min.y * k, -centre.z * k] }
  }, [gltf, height])
  return (
    <group position={fit.offset}>
      <primitive object={gltf.scene} scale={fit.k} />
    </group>
  )
}
