import { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';
import { createTimeOfDayState, sampleTimeOfDay } from '../../utils/timeOfDay';

function AnimatedFountain() {
  const ripple1Ref = useRef<THREE.Mesh>(null);
  const ripple2Ref = useRef<THREE.Mesh>(null);
  const plumeRef = useRef<THREE.Mesh>(null);
  const dropletsRef = useRef<THREE.InstancedMesh>(null);
  const ringLedMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const todRef = useRef(createTimeOfDayState());

  const jetCount = 16;
  const dropsPerJet = 7;
  const totalDrops = jetCount * dropsPerJet;

  const arcCurves = useMemo(() => {
    const curves: THREE.QuadraticBezierCurve3[] = [];
    for (let i = 0; i < jetCount; i++) {
      const a = (i / jetCount) * Math.PI * 2;
      curves.push(
        new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(Math.cos(a) * 6.65, 0.56, Math.sin(a) * 6.65),
          new THREE.Vector3(Math.cos(a) * 3.5, 4.35, Math.sin(a) * 3.5),
          new THREE.Vector3(Math.cos(a) * 1.25, 0.65, Math.sin(a) * 1.25)
        )
      );
    }
    return curves;
  }, []);

  const arcGeometries = useMemo(
    () => arcCurves.map((c) => new THREE.TubeGeometry(c, 18, 0.048, 6, false)),
    [arcCurves]
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpPt = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const tod = sampleTimeOfDay(useAppStore.getState().timeOfDay, todRef.current);
    const night = THREE.MathUtils.smoothstep(tod.nightFactor, 0.12, 0.85);
    if (ringLedMatRef.current) {
      ringLedMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.1, 2.2, night);
    }

    if (ripple1Ref.current) {
      const s1 = 1 + ((t * 0.42) % 1) * 2.4;
      ripple1Ref.current.scale.set(s1, s1, 1);
      (ripple1Ref.current.material as THREE.MeshBasicMaterial).opacity =
        (1 - ((t * 0.42) % 1)) * 0.45;
    }
    if (ripple2Ref.current) {
      const s2 = 1 + (((t * 0.42) + 0.5) % 1) * 2.4;
      ripple2Ref.current.scale.set(s2, s2, 1);
      (ripple2Ref.current.material as THREE.MeshBasicMaterial).opacity =
        (1 - (((t * 0.42) + 0.5) % 1)) * 0.45;
    }
    if (plumeRef.current) {
      plumeRef.current.scale.set(1, 1 + Math.sin(t * 7.5) * 0.08, 1);
    }

    if (dropletsRef.current) {
      let idx = 0;
      for (let j = 0; j < jetCount; j++) {
        const curve = arcCurves[j];
        for (let d = 0; d < dropsPerJet; d++) {
          const phase = (t * 0.9 + d / dropsPerJet + j * 0.06) % 1;
          curve.getPoint(phase, tmpPt);
          const s = 0.65 + Math.sin(phase * Math.PI) * 0.7;
          dummy.position.copy(tmpPt);
          dummy.scale.set(s, s * 1.45, s);
          dummy.updateMatrix();
          dropletsRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      dropletsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[-0.6, 0, 29]} name="animated-fountain">
      {/* Multi-tier classical-modern travertine fountain bowls */}
      <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.25, 0.95, 0.44, 32]} />
        <meshStandardMaterial color="#e6dfd3" roughness={0.48} />
      </mesh>
      <mesh position={[0, 2.25, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.64, 1.2, 24]} />
        <meshStandardMaterial color="#d8cfc1" roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.9, 0]} castShadow>
        <cylinderGeometry args={[1.12, 0.48, 0.32, 28]} />
        <meshStandardMaterial color="#ede6da" roughness={0.42} />
      </mesh>

      {/* Underwater LED uplight ring illuminating the fountain at dusk/night */}
      <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.55, 0.08, 8, 40]} />
        <meshStandardMaterial
          ref={ringLedMatRef}
          color="#a8f0ff"
          emissive="#4ad8f5"
          emissiveIntensity={0.1}
          toneMapped={false}
        />
      </mesh>

      {/* Central shimmering water plume */}
      <mesh ref={plumeRef} position={[0, 4.5, 0]}>
        <coneGeometry args={[0.58, 3.3, 16, 1, true]} />
        <meshBasicMaterial
          color="#e2f7ff"
          transparent
          opacity={0.56}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {arcGeometries.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshBasicMaterial color="#e8f9ff" transparent opacity={0.44} depthWrite={false} />
        </mesh>
      ))}

      <instancedMesh ref={dropletsRef} args={[undefined, undefined, totalDrops]}>
        <sphereGeometry args={[0.078, 6, 6]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.9} depthWrite={false} />
      </instancedMesh>

      <mesh ref={ripple1Ref} position={[0, 0.528, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.1, 2.3, 40]} />
        <meshBasicMaterial color="#d8f5ff" transparent opacity={0.38} depthWrite={false} />
      </mesh>
      <mesh ref={ripple2Ref} position={[0, 0.528, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.1, 2.3, 40]} />
        <meshBasicMaterial color="#d8f5ff" transparent opacity={0.38} depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * Smooth aerodynamic luxury car body extruded from an authentic side-profile curve.
 */
function buildCarBodyGeometry(isSuv: boolean): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  if (isSuv) {
    shape.moveTo(-2.35, 0.34);
    shape.lineTo(-2.35, 0.88);
    shape.quadraticCurveTo(-2.28, 1.05, -2.02, 1.1);
    shape.lineTo(-1.1, 1.12);
    shape.quadraticCurveTo(-0.4, 1.18, 0.05, 1.62);
    shape.lineTo(1.72, 1.64);
    shape.quadraticCurveTo(2.18, 1.56, 2.28, 1.15);
    shape.lineTo(2.35, 0.65);
    shape.quadraticCurveTo(2.35, 0.34, 2.08, 0.34);
    shape.closePath();
  } else {
    shape.moveTo(-2.4, 0.3);
    shape.lineTo(-2.38, 0.72);
    shape.quadraticCurveTo(-2.22, 0.92, -1.85, 0.96);
    shape.lineTo(-0.98, 0.98);
    shape.quadraticCurveTo(-0.4, 1.42, 0.2, 1.44);
    shape.lineTo(0.88, 1.4);
    shape.quadraticCurveTo(1.55, 1.06, 2.08, 0.94);
    shape.quadraticCurveTo(2.34, 0.86, 2.36, 0.56);
    shape.lineTo(2.32, 0.3);
    shape.closePath();
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.72,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.08,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.center();
  // Orient front of vehicle along +Z
  geo.rotateY(Math.PI / 2);
  return geo;
}

interface LuxuryCarProps {
  position: [number, number, number];
  rotationY: number;
  bodyColor: string;
  isSuv?: boolean;
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
}

function LuxuryCar({
  position,
  rotationY,
  bodyColor,
  isSuv = false,
  headlightMat,
  taillightMat,
}: LuxuryCarProps) {
  const bodyGeo = useMemo(() => buildCarBodyGeometry(isSuv), [isSuv]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Smooth aerodynamic painted shell */}
      <mesh
        geometry={bodyGeo}
        position={[0, isSuv ? 1.02 : 0.88, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color={bodyColor}
          roughness={0.16}
          metalness={0.58}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
        />
      </mesh>

      {/* Dark tinted wraparound window band */}
      <mesh position={[0, isSuv ? 1.32 : 1.12, isSuv ? -0.32 : -0.18]}>
        <boxGeometry args={[1.76, isSuv ? 0.36 : 0.28, isSuv ? 2.55 : 2.15]} />
        <meshPhysicalMaterial color="#18212b" roughness={0.06} metalness={0.7} clearcoat={1.0} />
      </mesh>

      {/* Sculpted dark front grille */}
      <mesh position={[0, 0.64, isSuv ? 2.38 : 2.42]}>
        <boxGeometry args={[1.18, 0.24, 0.08]} />
        <meshStandardMaterial color="#18181b" roughness={0.4} metalness={0.8} />
      </mesh>

      {/* Alloy multi-spoke wheels */}
      {[
        [-0.94, 0.36, 1.44],
        [0.94, 0.36, 1.44],
        [-0.94, 0.36, -1.42],
        [0.94, 0.36, -1.42],
      ].map(([wx, wy, wz], i) => (
        <group key={i} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.37, 0.37, 0.25, 22]} />
            <meshStandardMaterial color="#18181a" roughness={0.85} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.24, 0.24, 0.27, 16]} />
            <meshStandardMaterial color="#d8dade" roughness={0.22} metalness={0.88} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.08, 0.08, 0.29, 10]} />
            <meshStandardMaterial color="#2b2d30" roughness={0.4} metalness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Continuous sleek LED DRL headlight bar */}
      <mesh position={[0, isSuv ? 0.86 : 0.72, isSuv ? 2.41 : 2.44]} material={headlightMat}>
        <boxGeometry args={[1.6, 0.06, 0.04]} />
      </mesh>

      {/* Continuous sleek ruby taillight blade */}
      <mesh position={[0, isSuv ? 0.94 : 0.78, isSuv ? -2.38 : -2.4]} material={taillightMat}>
        <boxGeometry args={[1.56, 0.055, 0.04]} />
      </mesh>
    </group>
  );
}

export function ArrivalScene() {
  const viewMode = useAppStore((s) => s.viewMode);
  const bookingOpen = useAppStore((s) => s.bookingOpen);
  const goHome = useAppStore((s) => s.goHome);
  const selectFloor = useAppStore((s) => s.selectFloor);
  const setArrivalSpot = useAppStore((s) => s.setArrivalSpot);
  const todRef = useRef(createTimeOfDayState());

  const headlightMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#fff8e6',
        emissive: '#ffebb8',
        emissiveIntensity: 0.4,
        toneMapped: false,
      }),
    []
  );

  const taillightMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#c92a2a',
        emissive: '#ff3b30',
        emissiveIntensity: 0.4,
        toneMapped: false,
      }),
    []
  );

  useFrame(() => {
    const tod = sampleTimeOfDay(useAppStore.getState().timeOfDay, todRef.current);
    const night = THREE.MathUtils.smoothstep(tod.nightFactor, 0.12, 0.85);
    headlightMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 2.4, night);
    taillightMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 2.15, night);
  });

  return (
    <group name="arrival-details">
      <AnimatedFountain />

      {/* Sculpted contemporary luxury vehicles along roundabout & podium */}
      <LuxuryCar
        position={[-1.4, 0.04, 41.2]}
        rotationY={1.52}
        bodyColor="#f2ede4"
        isSuv
        headlightMat={headlightMat}
        taillightMat={taillightMat}
      />
      <LuxuryCar
        position={[-6.8, 0.04, 15.6]}
        rotationY={1.57}
        bodyColor="#b99c6d"
        headlightMat={headlightMat}
        taillightMat={taillightMat}
      />
      <LuxuryCar
        position={[11.6, 0.04, 29.2]}
        rotationY={-0.08}
        bodyColor="#1c2a44"
        headlightMat={headlightMat}
        taillightMat={taillightMat}
      />

      {/* Interactive in-world hotspot pills when exploring Arrival view (hidden while modal is open) */}
      {viewMode === 'arrival' && !bookingOpen && (
        <>
          <Html position={[-0.6, 3.8, 11.2]} center style={{ pointerEvents: 'auto' }}>
            <button
              type="button"
              onClick={() => selectFloor('14B', true)}
              className="glass-panel flex select-none items-center gap-2 whitespace-nowrap rounded-full border border-[#F2EDE3]/30 px-3 py-1.5 text-[11px] font-medium tracking-[0.04em] text-[#F2EDE3] shadow-lg transition-all hover:scale-105 hover:border-[#C19A45]"
            >
              <span className="h-2 w-2 rounded-full bg-[#C19A45] shadow-[0_0_8px_rgba(193,154,69,0.9)]" />
              <span>Explore 14B</span>
            </button>
          </Html>
          <Html position={[-0.6, 3.6, 29]} center style={{ pointerEvents: 'auto' }}>
            <button
              type="button"
              onClick={() => setArrivalSpot('fountain')}
              className="glass-panel flex select-none items-center gap-2 whitespace-nowrap rounded-full border border-[#F2EDE3]/30 px-3 py-1.5 text-[11px] font-medium tracking-[0.04em] text-[#F2EDE3] shadow-lg transition-all hover:scale-105 hover:border-[#C19A45]"
            >
              <span className="h-2 w-2 rounded-full bg-sky-300 shadow-[0_0_8px_rgba(125,211,252,0.9)]" />
              <span>Fountain court</span>
            </button>
          </Html>
          <Html position={[14.5, 2.2, 34]} center style={{ pointerEvents: 'auto' }}>
            <button
              type="button"
              onClick={goHome}
              className="glass-panel flex select-none items-center gap-2 whitespace-nowrap rounded-full border border-[#F2EDE3]/30 px-3 py-1.5 text-[11px] font-medium tracking-[0.04em] text-[#F2EDE3] shadow-lg transition-all hover:scale-105 hover:border-[#C19A45]"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
              <span>Full tower</span>
            </button>
          </Html>
        </>
      )}
    </group>
  );
}
