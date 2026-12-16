import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { buildShapes } from '../components/JewelScene/shapes';
import { TRAJES } from './trajes';

// Tamaño y altura de cada traje para que todos llenen la caja igual.
const AJUSTE: Record<string, { s: number; y: number }> = {
  ico: { s: 0.82, y: 0 },
  growth: { s: 0.85, y: -0.12 },
  knot: { s: 0.95, y: 0 },
  octa: { s: 0.78, y: 0 },
  crown: { s: 1.15, y: -0.45 },
};

interface Giro {
  arrastre: { x: number; y: number } | null;
  ang: number;
  incl: number;
  t: number;
}

function Pieza({ paso, giro }: { paso: number; giro: React.MutableRefObject<Giro> }) {
  const shapes = useMemo(() => buildShapes('full'), []);
  const grupo = useRef<THREE.Group>(null);
  const pesos = useRef<number[]>(TRAJES.map((_, i) => (i === paso ? 1 : 0)));
  useEffect(() => () => Object.values(shapes).forEach((s) => s.mesh.traverse((o) => (o as THREE.Mesh).geometry?.dispose())), [shapes]);
  useFrame((state, dt) => {
    const g = giro.current;
    // Se mece en vez de girar completa: las barras de «Medir» nunca se ven de espaldas (bajando).
    if (!g.arrastre) g.t += dt;
    TRAJES.forEach((nombre, i) => {
      const w = (pesos.current[i] = THREE.MathUtils.damp(pesos.current[i], i === paso ? 1 : 0, 7, dt));
      const malla = shapes[nombre].mesh;
      malla.visible = w > 0.01;
      malla.scale.setScalar(w * AJUSTE[nombre].s);
      malla.position.y = AJUSTE[nombre].y;
    });
    // La corona late como en la escena original.
    (shapes.crown.material as THREE.MeshStandardMaterial).emissiveIntensity =
      0.18 + pesos.current[4] * (0.3 + Math.sin(state.clock.elapsedTime * 2.2) * 0.16);
    if (grupo.current) {
      grupo.current.rotation.y = g.ang + 0.55 * Math.sin(g.t * 0.45);
      grupo.current.rotation.x = g.incl;
    }
  });
  return (
    <group ref={grupo}>
      {TRAJES.map((n) => (
        <primitive key={n} object={shapes[n].mesh} />
      ))}
    </group>
  );
}

/** La joya del repo (shapes.ts) dentro de la caja del método. Solo se carga en escritorio y después del primer contenido. */
export default function JoyaCanvas({ paso, etiqueta }: { paso: number; etiqueta: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const giro = useRef<Giro>({ arrastre: null, ang: 0.35, incl: 0.25, t: 0 });
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (caja.current) io.observe(caja.current);
    return () => io.disconnect();
  }, []);
  const g = giro.current;
  return (
    <div
      ref={caja}
      className="gem"
      role="img"
      aria-label={etiqueta}
      onPointerDown={(e) => {
        g.arrastre = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!g.arrastre) return;
        g.ang += (e.clientX - g.arrastre.x) * 0.01;
        g.incl = Math.max(-0.4, Math.min(0.9, g.incl + (e.clientY - g.arrastre.y) * 0.006));
        g.arrastre = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={() => (g.arrastre = null)}
      onPointerCancel={() => (g.arrastre = null)}
    >
      <Canvas
        dpr={[1, 2]}
        // Fuera de pantalla no dibuja.
        frameloop={visible ? 'always' : 'never'}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 0, 5], fov: 42 }}
      >
        <ambientLight color="#ffffff" intensity={0.55} />
        <directionalLight color="#fff1d6" intensity={1.5} position={[-3, 4, 5]} />
        <pointLight color="#e8b765" intensity={1.25} distance={22} position={[-2.6, 2.6, 3.2]} />
        <directionalLight color="#ff5a7a" intensity={0.75} position={[4, -2, -3]} />
        <Environment resolution={256} frames={1}>
          <Lightformer intensity={1.4} position={[0, 3, 4]} scale={[6, 3, 1]} />
          <Lightformer intensity={0.8} color="#e8b765" position={[-4, 1, 2]} scale={[3, 3, 1]} />
          <Lightformer intensity={0.5} color="#9db8ff" position={[4, -1, -3]} scale={[3, 3, 1]} />
        </Environment>
        <Pieza paso={paso} giro={giro} />
      </Canvas>
    </div>
  );
}
