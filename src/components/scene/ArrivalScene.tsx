import { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ASSET_MANIFEST } from '../../config/assets';
import { GltfVehicleSlot } from './ModelSlots';
import { useAppStore } from '../../store/useAppStore';
import { createTimeOfDayState, sampleTimeOfDay } from '../../utils/timeOfDay';
import { HotspotPin } from '../ui/HotspotPin';

function AnimatedFountain() {
  const ripple1Ref = useRef<THREE.Mesh>(null);
  const ripple2Ref = useRef<THREE.Mesh>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const arcTexRef = useRef<THREE.CanvasTexture | null>(null);
  const ringLedMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const todRef = useRef(createTimeOfDayState());

  // Build silky translucent continuous parabolic water arc tubes (NO bead dots!)
  const jetCount = 16;
  const arcGeometries = useMemo(() => {
    const geos: THREE.TubeGeometry[] = [];
    for (let j = 0; j < jetCount; j++) {
      const angle = (j / jetCount) * Math.PI * 2;
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 24; k++) {
        const u = k / 24;
        const inv = 1 - u;
        const r = inv * inv * 6.8 + 2 * inv * u * 3.55 + u * u * 1.35;
        const y = inv * inv * 0.54 + 2 * inv * u * 4.85 + u * u * 0.65;
        pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      geos.push(new THREE.TubeGeometry(curve, 32, 0.045, 6, false));
    }
    return geos;
  }, []);

  const arcFlowTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, 'rgba(235,250,255,0.65)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.5, 'rgba(220,246,255,0.55)');
    g.addColorStop(0.75, 'rgba(255,255,255,0.95)');
    g.addColorStop(1, 'rgba(235,250,255,0.65)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 32);
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.repeat.set(3, 1);
    arcTexRef.current = t;
    return t;
  }, []);

  // Fine mist spray strictly for the tall center plume + gentle splash mist
  const centerParticles = 420;
  const { positions, seeds, phases } = useMemo(() => {
    const pos = new Float32Array(centerParticles * 3);
    const s = new Float32Array(centerParticles);
    const p = new Float32Array(centerParticles);
    for (let k = 0; k < centerParticles; k++) {
      s[k] = k;
      p[k] = k / centerParticles;
    }
    return { positions: pos, seeds: s, phases: p };
  }, []);

  const sprayTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(0.45, 'rgba(220,246,255,0.4)');
    g.addColorStop(1, 'rgba(220,246,255,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const tod = sampleTimeOfDay(useAppStore.getState().timeOfDay, todRef.current);
    const night = THREE.MathUtils.smoothstep(tod.nightFactor, 0.12, 0.85);
    if (ringLedMatRef.current) {
      ringLedMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.12, 2.2, night);
    }

    if (arcTexRef.current) {
      arcTexRef.current.offset.x = -(t * 0.95) % 1;
    }

    if (ripple1Ref.current) {
      const s1 = 1 + ((t * 0.42) % 1) * 2.4;
      ripple1Ref.current.scale.set(s1, s1, 1);
      (ripple1Ref.current.material as THREE.MeshBasicMaterial).opacity =
        (1 - ((t * 0.42) % 1)) * 0.42;
    }
    if (ripple2Ref.current) {
      const s2 = 1 + (((t * 0.42) + 0.5) % 1) * 2.4;
      ripple2Ref.current.scale.set(s2, s2, 1);
      (ripple2Ref.current.material as THREE.MeshBasicMaterial).opacity =
        (1 - (((t * 0.42) + 0.5) % 1)) * 0.42;
    }

    if (pointsRef.current) {
      const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < centerParticles; i++) {
        const seed = seeds[i];
        const base = phases[i];
        const u = (base + t * 1.15) % 1;
        const spread = 0.08 + u * u * 0.72;
        const a = (seed * 2.1 + u * 6.2 + t * 1.4) % (Math.PI * 2);
        const y = 2.95 + Math.sin(u * Math.PI * 0.86) * 4.45;
        arr[i * 3] = Math.cos(a) * spread * Math.sin(i * 3.7);
        arr[i * 3 + 1] = y;
        arr[i * 3 + 2] = Math.sin(a) * spread * Math.cos(i * 2.9);
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group position={[-0.6, 0, 29]} name="animated-fountain">
      {/* Multi-tier classical-modern travertine fountain bowls */}
      <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.35, 0.98, 0.44, 36]} />
        <meshStandardMaterial color="#F1E9DA" roughness={0.44} />
      </mesh>
      <mesh position={[0, 2.25, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.66, 1.2, 24]} />
        <meshStandardMaterial color="#E5DCCB" roughness={0.46} />
      </mesh>
      <mesh position={[0, 2.9, 0]} castShadow>
        <cylinderGeometry args={[1.18, 0.5, 0.32, 32]} />
        <meshStandardMaterial color="#F5EFE3" roughness={0.4} />
      </mesh>

      {/* Underwater LED uplight ring */}
      <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.55, 0.08, 8, 40]} />
        <meshStandardMaterial
          ref={ringLedMatRef}
          color="#a8f0ff"
          emissive="#4ad8f5"
          emissiveIntensity={0.12}
          toneMapped={false}
        />
      </mesh>

      {/* Smooth silky continuous translucent water arcs */}
      {arcGeometries.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial
            map={arcFlowTexture}
            color="#eaf8ff"
            transparent
            opacity={0.48}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Soft translucent shimmering center jet core */}
      <mesh position={[0, 5.1, 0]}>
        <cylinderGeometry args={[0.08, 0.24, 4.4, 16, 1, true]} />
        <meshBasicMaterial color="#effaff" transparent opacity={0.32} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Fine mist plume around tall center spray */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={centerParticles}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          map={sprayTexture}
          color="#f2fbff"
          size={0.44}
          transparent
          opacity={0.62}
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </points>

      <mesh ref={ripple1Ref} position={[0, 0.528, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.1, 2.3, 44]} />
        <meshBasicMaterial color="#dcf7ff" transparent opacity={0.4} depthWrite={false} />
      </mesh>
      <mesh ref={ripple2Ref} position={[0, 0.528, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.1, 2.3, 44]} />
        <meshBasicMaterial color="#dcf7ff" transparent opacity={0.4} depthWrite={false} />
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
  const arrivalSpot = useAppStore((s) => s.arrivalSpot);
  const hoveredArrivalSpot = useAppStore((s) => s.hoveredArrivalSpot);
  const setHoveredArrivalSpot = useAppStore((s) => s.setHoveredArrivalSpot);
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

      {/* Sculpted luxury vehicles (auto-upgrades to CC0 .glb when configured in ASSET_MANIFEST.models) */}
      {/* White SUV prominently in front of the fountain basin */}
      <GltfVehicleSlot
        url={ASSET_MANIFEST.models.luxurySuv}
        position={[4.8, 0.04, 39.2]}
        rotationY={1.32}
        targetLength={4.85}
        bodyColor="#f5f3ee"
        fallback={
          <LuxuryCar
            position={[4.8, 0.04, 39.2]}
            rotationY={1.32}
            bodyColor="#f5f3ee"
            isSuv
            headlightMat={headlightMat}
            taillightMat={taillightMat}
          />
        }
      />
      {/* Bronze/champagne sedan parked near the glass lobby entrance */}
      <GltfVehicleSlot
        url={ASSET_MANIFEST.models.luxurySedan}
        position={[-7.8, 0.04, 15.8]}
        rotationY={1.57}
        targetLength={4.75}
        bodyColor="#a88e68"
        fallback={
          <LuxuryCar
            position={[-7.8, 0.04, 15.8]}
            rotationY={1.57}
            bodyColor="#a88e68"
            headlightMat={headlightMat}
            taillightMat={taillightMat}
          />
        }
      />
      {/* Obsidian dark luxury sedan pulled gracefully right so the revolving door is unobstructed */}
      <GltfVehicleSlot
        url={ASSET_MANIFEST.models.luxurySedan}
        position={[11.6, 0.04, 24.8]}
        rotationY={-0.36}
        targetLength={4.75}
        bodyColor="#151c28"
        fallback={
          <LuxuryCar
            position={[11.6, 0.04, 24.8]}
            rotationY={-0.36}
            bodyColor="#151c28"
            headlightMat={headlightMat}
            taillightMat={taillightMat}
          />
        }
      />

      {/* Exact Round 3 Arrival dots: 1 ENTRANCE, 2 FOUNTAIN COURT, 3 PORTE-COCHÈRE */}
      {viewMode === 'arrival' && !bookingOpen && (
        <>
          <Html position={[-0.6, 3.15, 11.1]} center style={{ pointerEvents: 'auto' }}>
            <HotspotPin
              variant="arrival"
              number="1"
              label="ENTRANCE"
              isActive={arrivalSpot === 'entrance'}
              isHighlighted={hoveredArrivalSpot === 'entrance'}
              onHoverChange={(h) => setHoveredArrivalSpot(h ? 'entrance' : null)}
              onClick={() => setArrivalSpot('entrance')}
            />
          </Html>
          <Html position={[-0.6, 3.25, 29.0]} center style={{ pointerEvents: 'auto' }}>
            <HotspotPin
              variant="arrival"
              number="2"
              label="FOUNTAIN COURT"
              isActive={arrivalSpot === 'fountain'}
              isHighlighted={hoveredArrivalSpot === 'fountain'}
              onHoverChange={(h) => setHoveredArrivalSpot(h ? 'fountain' : null)}
              onClick={() => setArrivalSpot('fountain')}
            />
          </Html>
          <Html position={[-9.2, 5.45, 15.8]} center style={{ pointerEvents: 'auto' }}>
            <HotspotPin
              variant="arrival"
              number="3"
              label="PORTE-COCHÈRE"
              isActive={arrivalSpot === 'porte-cochere'}
              isHighlighted={hoveredArrivalSpot === 'porte-cochere'}
              onHoverChange={(h) => setHoveredArrivalSpot(h ? 'porte-cochere' : null)}
              onClick={() => setArrivalSpot('porte-cochere')}
            />
          </Html>
        </>
      )}
    </group>
  );
}
