import { useEffect, useMemo, useRef } from 'react';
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

  // Build delicate proportionate parabolic water arc streams sized to the smaller r=4.35 m fountain
  const jetCount = 12;
  const arcGeometries = useMemo(() => {
    const geos: THREE.TubeGeometry[] = [];
    for (let j = 0; j < jetCount; j++) {
      const angle = (j / jetCount) * Math.PI * 2;
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 24; k++) {
        const u = k / 24;
        const inv = 1 - u;
        const r = inv * inv * 3.6 + 2 * inv * u * 1.9 + u * u * 0.78;
        const y = inv * inv * 0.5 + 2 * inv * u * 2.55 + u * u * 0.56;
        pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      geos.push(new THREE.TubeGeometry(curve, 28, 0.02, 6, false));
    }
    return geos;
  }, []);

  // Delicate secondary lower cascade arcs spilling gracefully from the mid bowl
  const innerArcGeometries = useMemo(() => {
    const geos: THREE.TubeGeometry[] = [];
    for (let j = 0; j < 8; j++) {
      const angle = (j / 8) * Math.PI * 2 + 0.2;
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 16;
        const inv = 1 - u;
        const r = inv * inv * 1.32 + 2 * inv * u * 1.85 + u * u * 2.25;
        const y = inv * inv * 1.15 + 2 * inv * u * 1.4 + u * u * 0.48;
        pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      geos.push(new THREE.TubeGeometry(curve, 20, 0.015, 5, false));
    }
    return geos;
  }, []);

  // Splash positions where the outer jets meet the water surface
  const jetSplashPositions = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let j = 0; j < jetCount; j++) {
      const a = (j / jetCount) * Math.PI * 2;
      pts.push([Math.cos(a) * 3.6, Math.sin(a) * 3.6]);
    }
    return pts;
  }, []);

  useEffect(() => {
    return () => {
      arcGeometries.forEach((g) => g.dispose());
      innerArcGeometries.forEach((g) => g.dispose());
    };
  }, [arcGeometries, innerArcGeometries]);

  const arcFlowTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, 'rgba(215,244,255,0.28)');
    g.addColorStop(0.22, 'rgba(255,255,255,0.88)');
    g.addColorStop(0.45, 'rgba(200,236,252,0.22)');
    g.addColorStop(0.72, 'rgba(255,255,255,0.78)');
    g.addColorStop(1, 'rgba(215,244,255,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 32);
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.repeat.set(4, 1);
    arcTexRef.current = t;
    return t;
  }, []);

  useEffect(() => {
    return () => {
      arcFlowTexture.dispose();
    };
  }, [arcFlowTexture]);

  // Delicate airy mist spray strictly tapering upward around the center spire (no chunky snowballs!)
  const centerParticles = 280;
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

  useEffect(() => {
    return () => {
      sprayTexture.dispose();
    };
  }, [sprayTexture]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const tod = sampleTimeOfDay(useAppStore.getState().timeOfDay, todRef.current);
    const night = THREE.MathUtils.smoothstep(tod.nightFactor, 0.12, 0.85);
    if (ringLedMatRef.current) {
      ringLedMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.08, 1.15, night);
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
        const spread = 0.03 + Math.pow(u, 1.4) * 0.24;
        const a = (seed * 2.1 + u * 6.2 + t * 1.4) % (Math.PI * 2);
        const y = 1.9 + Math.sin(u * Math.PI * 0.88) * 1.85;
        arr[i * 3] = Math.cos(a) * spread * Math.sin(i * 3.7);
        arr[i * 3 + 1] = y;
        arr[i * 3 + 2] = Math.sin(a) * spread * Math.cos(i * 2.9);
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group position={[-0.6, 0, 30.5]} name="animated-fountain">
      {/* Compact, proportionate multi-tier travertine fountain bowls (~40% smaller!) */}
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.38, 0.58, 0.28, 32]} />
        <meshStandardMaterial color="#F1E9DA" roughness={0.44} />
      </mesh>
      <mesh position={[0, 1.48, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.42, 0.68, 20]} />
        <meshStandardMaterial color="#E5DCCB" roughness={0.46} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <cylinderGeometry args={[0.72, 0.3, 0.22, 28]} />
        <meshStandardMaterial color="#F5EFE3" roughness={0.4} />
      </mesh>

      {/* Subtle sea-glass underwater LED uplight ring */}
      <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.55, 0.048, 8, 36]} />
        <meshStandardMaterial
          ref={ringLedMatRef}
          color="#6dc1d1"
          emissive="#2f98ad"
          emissiveIntensity={0.08}
          toneMapped
        />
      </mesh>

      {/* Delicate silky translucent outer water arcs */}
      {arcGeometries.map((g, i) => (
        <mesh key={`outer-${i}`} geometry={g}>
          <meshBasicMaterial
            map={arcFlowTexture}
            color="#f0faff"
            transparent
            opacity={0.42}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Graceful secondary inner cascade streams spilling from the mid bowl */}
      {innerArcGeometries.map((g, i) => (
        <mesh key={`inner-${i}`} geometry={g}>
          <meshBasicMaterial
            map={arcFlowTexture}
            color="#e6f7ff"
            transparent
            opacity={0.34}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Soft translucent shimmering splash rings where outer jets meet the water */}
      {jetSplashPositions.map(([sx, sz], i) => (
        <mesh key={`splash-${i}`} position={[sx, 0.478, sz]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.05, 0.24, 14]} />
          <meshBasicMaterial color="#e6f8ff" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      ))}

      {/* Elegant lower tapering vertical center water spire (proportional to smaller fountain!) */}
      <mesh position={[0, 2.75, 0]}>
        <cylinderGeometry args={[0.03, 0.1, 1.85, 14, 1, true]} />
        <meshBasicMaterial
          map={arcFlowTexture}
          color="#f4fcff"
          transparent
          opacity={0.46}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 2.48, 0]}>
        <cylinderGeometry args={[0.09, 0.22, 1.32, 14, 1, true]} />
        <meshBasicMaterial
          color="#e5f6ff"
          transparent
          opacity={0.2}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Delicate airy mist halo around the center spire */}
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
          size={0.18}
          transparent
          opacity={0.34}
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </points>

      <mesh ref={ripple1Ref} position={[0, 0.48, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.15, 1.28, 36]} />
        <meshBasicMaterial color="#dcf7ff" transparent opacity={0.4} depthWrite={false} />
      </mesh>
      <mesh ref={ripple2Ref} position={[0, 0.48, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.15, 1.28, 36]} />
        <meshBasicMaterial color="#dcf7ff" transparent opacity={0.4} depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * Three-layer luxury car geometry built in exact ground-relative coordinates:
 * - Lower body chassis stops cleanly at the beltline (no box swallowing the glass!)
 * - Dark wraparound tinted glass greenhouse sits completely exposed above the beltline
 * - Painted roof cap and subtle side pillars crown the cabin realistically
 * Extrude depth is centered ONLY on Z before rotateY(+PI/2), so shape x -> -Z, y -> Y.
 */
function extrudeCenteredSideProfile(
  shape: THREE.Shape,
  depth: number,
  bevelThickness: number,
  bevelSize: number,
  bevelSegments: number,
  curveSegments = 16
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments,
    curveSegments,
  });
  geo.translate(0, 0, -depth * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

function buildCarLowerBodyGeometry(isSuv: boolean): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  if (isSuv) {
    // Front bumper at x = -2.32 (+Z world), rear bumper at x = +2.30 (-Z world)
    shape.moveTo(-2.14, 0.34);
    shape.lineTo(-2.32, 0.56);
    shape.lineTo(-2.3, 0.96);
    shape.quadraticCurveTo(-2.18, 1.09, -1.86, 1.11);
    shape.lineTo(-0.92, 1.12);
    shape.lineTo(2.04, 1.12);
    shape.quadraticCurveTo(2.26, 1.08, 2.3, 0.88);
    shape.lineTo(2.26, 0.44);
    shape.quadraticCurveTo(2.2, 0.34, 1.98, 0.34);
    shape.closePath();
  } else {
    shape.moveTo(-2.16, 0.28);
    shape.lineTo(-2.35, 0.5);
    shape.lineTo(-2.3, 0.78);
    shape.quadraticCurveTo(-2.12, 0.91, -1.78, 0.93);
    shape.lineTo(-0.92, 0.94);
    shape.lineTo(1.74, 0.95);
    shape.quadraticCurveTo(2.22, 0.91, 2.3, 0.7);
    shape.lineTo(2.26, 0.38);
    shape.quadraticCurveTo(2.18, 0.28, 1.96, 0.28);
    shape.closePath();
  }
  return extrudeCenteredSideProfile(shape, 1.72, 0.12, 0.06, 4, 18);
}

function buildCarGreenhouseGeometry(isSuv: boolean): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  if (isSuv) {
    // Starts cleanly at the beltline y = 1.08 and sweeps up to the roof at y = 1.62
    s.moveTo(-0.92, 1.08);
    s.quadraticCurveTo(-0.56, 1.44, -0.22, 1.62);
    s.lineTo(1.72, 1.62);
    s.quadraticCurveTo(2.02, 1.48, 2.1, 1.08);
    s.closePath();
  } else {
    s.moveTo(-0.92, 0.9);
    s.quadraticCurveTo(-0.46, 1.26, -0.02, 1.37);
    s.lineTo(0.84, 1.37);
    s.quadraticCurveTo(1.38, 1.22, 1.72, 0.9);
    s.closePath();
  }
  return extrudeCenteredSideProfile(s, 1.56, 0.075, 0.025, 2, 16);
}

function buildCarRoofGeometry(isSuv: boolean): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  if (isSuv) {
    s.moveTo(-0.28, 1.58);
    s.quadraticCurveTo(-0.08, 1.7, 0.18, 1.71);
    s.lineTo(1.66, 1.71);
    s.quadraticCurveTo(1.88, 1.68, 1.92, 1.57);
    s.closePath();
  } else {
    s.moveTo(-0.08, 1.33);
    s.quadraticCurveTo(0.18, 1.44, 0.42, 1.44);
    s.lineTo(0.82, 1.44);
    s.quadraticCurveTo(1.02, 1.42, 1.08, 1.32);
    s.closePath();
  }
  return extrudeCenteredSideProfile(s, 1.52, 0.08, 0.02, 2, 14);
}

interface LuxuryCarProps {
  position: [number, number, number];
  rotationY: number;
  bodyColor: string;
  isSuv?: boolean;
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  contactShadowTex: THREE.CanvasTexture;
}

function LuxuryCar({
  position,
  rotationY,
  bodyColor,
  isSuv = false,
  headlightMat,
  taillightMat,
  contactShadowTex,
}: LuxuryCarProps) {
  const bodyGeo = useMemo(() => buildCarLowerBodyGeometry(isSuv), [isSuv]);
  const glassGeo = useMemo(() => buildCarGreenhouseGeometry(isSuv), [isSuv]);
  const roofGeo = useMemo(() => buildCarRoofGeometry(isSuv), [isSuv]);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      glassGeo.dispose();
      roofGeo.dispose();
    };
  }, [bodyGeo, glassGeo, roofGeo]);

  const frontZ = isSuv ? 2.38 : 2.41;
  const rearZ = isSuv ? -2.36 : -2.36;
  const wheelY = isSuv ? 0.38 : 0.35;
  const wheelR = isSuv ? 0.39 : 0.36;
  const isLightPaint = bodyColor.toLowerCase() === '#f5f3ee';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Soft grounded contact shadow anchoring tires and chassis firmly to the asphalt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <planeGeometry args={[2.95, 5.85]} />
        <meshBasicMaterial
          map={contactShadowTex}
          transparent
          opacity={0.78}
          depthWrite={false}
        />
      </mesh>

      {/* Layer 1: Sculpted lower painted body shell (beltline down) */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={bodyColor}
          roughness={isLightPaint ? 0.2 : 0.16}
          metalness={isLightPaint ? 0.36 : 0.62}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          envMapIntensity={1.45}
        />
      </mesh>

      {/* Layer 2: Exposed glossy wraparound dark tinted glass greenhouse */}
      <mesh geometry={glassGeo}>
        <meshPhysicalMaterial
          color="#131c26"
          roughness={0.05}
          metalness={0.82}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          envMapIntensity={1.45}
        />
      </mesh>

      {/* Layer 3: Painted roof cap matching body color */}
      <mesh geometry={roofGeo} castShadow>
        <meshPhysicalMaterial
          color={bodyColor}
          roughness={isLightPaint ? 0.2 : 0.16}
          metalness={isLightPaint ? 0.36 : 0.6}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          envMapIntensity={1.45}
        />
      </mesh>

      {/* Subtle satin-chrome beltline trim & flush door handles along both sides */}
      {[-0.96, 0.96].map((sx) => (
        <group key={`trim-${sx}`}>
          <mesh position={[sx * 0.89, isSuv ? 1.095 : 0.915, isSuv ? -0.45 : -0.32]}>
            <boxGeometry args={[0.025, 0.028, isSuv ? 2.86 : 2.38]} />
            <meshStandardMaterial color="#cfd3d8" roughness={0.2} metalness={0.92} />
          </mesh>
          <mesh position={[sx * 1.02, isSuv ? 0.94 : 0.78, 0.05]}>
            <boxGeometry args={[0.03, 0.035, 0.22]} />
            <meshStandardMaterial color="#d2d5da" roughness={0.24} metalness={0.85} />
          </mesh>
          <mesh position={[sx * 1.02, isSuv ? 0.94 : 0.78, -0.82]}>
            <boxGeometry args={[0.03, 0.035, 0.22]} />
            <meshStandardMaterial color="#d2d5da" roughness={0.24} metalness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Thin gloss-black / body-tone side pillar accents for authentic glazing separation */}
      {[-0.845, 0.845].map((px) => (
        <group key={px}>
          {/* Subtle B-pillar divider */}
          <mesh position={[px, isSuv ? 1.36 : 1.15, isSuv ? -0.15 : -0.18]}>
            <boxGeometry args={[0.04, isSuv ? 0.48 : 0.38, 0.1]} />
            <meshStandardMaterial color="#101419" roughness={0.22} metalness={0.55} />
          </mesh>
          {/* Thin C-pillar body trim */}
          <mesh
            position={[px, isSuv ? 1.35 : 1.13, isSuv ? -1.86 : -1.24]}
            rotation={[isSuv ? -0.22 : -0.68, 0, 0]}
          >
            <boxGeometry args={[0.055, isSuv ? 0.54 : 0.46, isSuv ? 0.24 : 0.18]} />
            <meshPhysicalMaterial
              color={bodyColor}
              roughness={0.2}
              metalness={0.5}
              clearcoat={0.9}
            />
          </mesh>
        </group>
      ))}

      {/* Subtle side wing mirrors */}
      {[-0.96, 0.96].map((mx) => (
        <mesh key={mx} position={[mx, isSuv ? 1.16 : 0.98, 0.58]}>
          <boxGeometry args={[0.18, 0.1, 0.14]} />
          <meshStandardMaterial color={bodyColor} roughness={0.22} metalness={0.55} />
        </mesh>
      ))}

      {/* Sculpted dark front grille with refined satin horizontal slats */}
      <mesh position={[0, isSuv ? 0.68 : 0.56, frontZ + 0.01]}>
        <boxGeometry args={[1.22, isSuv ? 0.3 : 0.22, 0.07]} />
        <meshStandardMaterial color="#121418" roughness={0.35} metalness={0.82} />
      </mesh>
      {[0.07, 0, -0.07].map((dy, gi) => (
        <mesh key={gi} position={[0, (isSuv ? 0.68 : 0.56) + dy * (isSuv ? 1.0 : 0.7), frontZ + 0.048]}>
          <boxGeometry args={[1.14, 0.018, 0.018]} />
          <meshStandardMaterial color="#bfc5cd" roughness={0.22} metalness={0.92} />
        </mesh>
      ))}
      {/* Sculpted vertical side air intakes flanking the grille */}
      {[-0.74, 0.74].map((ix) => (
        <mesh key={`intake-${ix}`} position={[ix, isSuv ? 0.62 : 0.52, frontZ + 0.012]}>
          <boxGeometry args={[0.14, isSuv ? 0.26 : 0.18, 0.05]} />
          <meshStandardMaterial color="#14171c" roughness={0.42} metalness={0.6} />
        </mesh>
      ))}
      {/* Subtle chrome/satin lower splitter trim */}
      <mesh position={[0, isSuv ? 0.46 : 0.38, frontZ + 0.01]}>
        <boxGeometry args={[1.48, 0.05, 0.06]} />
        <meshStandardMaterial color="#d2d5da" roughness={0.25} metalness={0.88} />
      </mesh>

      {/* Multi-spoke machined alloy wheels with dark arch liners and radial spoke detail */}
      {[
        [-0.94, wheelY, 1.42],
        [0.94, wheelY, 1.42],
        [-0.94, wheelY, -1.4],
        [0.94, wheelY, -1.4],
      ].map(([wx, wy, wz], i) => (
        <group key={i} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <mesh position={[0, wx < 0 ? -0.14 : 0.14, 0]}>
            <cylinderGeometry args={[wheelR + 0.06, wheelR + 0.06, 0.12, 20]} />
            <meshStandardMaterial color="#0e1013" roughness={0.92} />
          </mesh>
          <mesh castShadow>
            <cylinderGeometry args={[wheelR, wheelR, 0.25, 24]} />
            <meshStandardMaterial color="#16171a" roughness={0.88} />
          </mesh>
          {/* Dark recessed wheel barrel */}
          <mesh>
            <cylinderGeometry args={[wheelR * 0.68, wheelR * 0.68, 0.265, 20]} />
            <meshStandardMaterial color="#1f2227" roughness={0.45} metalness={0.7} />
          </mesh>
          {/* Outer machined alloy rim lip ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, wx < 0 ? 0.132 : -0.132, 0]}>
            <torusGeometry args={[wheelR * 0.67, 0.022, 8, 24]} />
            <meshStandardMaterial color="#dde0e4" roughness={0.18} metalness={0.94} />
          </mesh>
          {/* 5 crisp twin-alloy spokes */}
          {[0, 1, 2, 3, 4].map((si) => (
            <mesh
              key={si}
              position={[0, wx < 0 ? 0.134 : -0.134, 0]}
              rotation={[0, (si / 5) * Math.PI * 2, 0]}
            >
              <boxGeometry args={[wheelR * 1.24, 0.018, 0.036]} />
              <meshStandardMaterial color="#d4d7dc" roughness={0.2} metalness={0.92} />
            </mesh>
          ))}
          <mesh position={[0, wx < 0 ? 0.14 : -0.14, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.035, 12]} />
            <meshStandardMaterial color="#202328" roughness={0.35} metalness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Recessed dark headlight housing bezel so DRL pops razor-sharp even on white SUV paint */}
      <mesh position={[0, isSuv ? 0.94 : 0.74, frontZ + 0.005]}>
        <boxGeometry args={[1.76, 0.13, 0.05]} />
        <meshStandardMaterial color="#14181f" roughness={0.32} metalness={0.65} />
      </mesh>

      {/* Continuous sleek LED DRL headlight bar */}
      <mesh position={[0, isSuv ? 0.94 : 0.74, frontZ + 0.032]} material={headlightMat}>
        <boxGeometry args={[1.64, 0.055, 0.035]} />
      </mesh>

      {/* Dark recessed rear light bar housing + sleek ruby taillight blade */}
      <mesh position={[0, isSuv ? 0.96 : 0.78, rearZ - 0.005]}>
        <boxGeometry args={[1.72, 0.11, 0.05]} />
        <meshStandardMaterial color="#161414" roughness={0.32} metalness={0.55} />
      </mesh>
      <mesh position={[0, isSuv ? 0.96 : 0.78, rearZ - 0.032]} material={taillightMat}>
        <boxGeometry args={[1.6, 0.055, 0.035]} />
      </mesh>
    </group>
  );
}

export function ArrivalScene() {
  const viewMode = useAppStore((s) => s.viewMode);
  const bookingOpen = useAppStore((s) => s.bookingOpen);
  const arrivalSpot = useAppStore((s) => s.arrivalSpot);
  const arrivalIndicatorShown = useAppStore((s) => s.arrivalIndicatorShown);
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

  const contactShadowTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 128, 18, 64, 128, 118);
    g.addColorStop(0, 'rgba(6, 8, 12, 0.82)');
    g.addColorStop(0.55, 'rgba(8, 10, 14, 0.48)');
    g.addColorStop(1, 'rgba(8, 10, 14, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 256);
    const t = new THREE.CanvasTexture(canvas);
    return t;
  }, []);

  useEffect(() => {
    return () => {
      headlightMat.dispose();
      taillightMat.dispose();
      contactShadowTex.dispose();
    };
  }, [headlightMat, taillightMat, contactShadowTex]);

  useFrame(() => {
    const tod = sampleTimeOfDay(useAppStore.getState().timeOfDay, todRef.current);
    const night = THREE.MathUtils.smoothstep(tod.nightFactor, 0.12, 0.85);
    headlightMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 2.4, night);
    taillightMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 2.15, night);
  });

  return (
    <group name="arrival-details">
      <AnimatedFountain />

      {/* Vehicles strictly aligned on physical traffic lanes (zero reversing / zero fountain crossing!) */}
      {/* 1. White SUV circulating counterclockwise on east lane of the wide 10.2 m roundabout loop */}
      <GltfVehicleSlot
        url={ASSET_MANIFEST.models.luxurySuv}
        position={[9.6, 0.045, 34.5]}
        rotationY={Math.PI * 0.88}
        targetLength={4.85}
        bodyColor="#f5f3ee"
        fallback={
          <LuxuryCar
            position={[9.6, 0.045, 34.5]}
            rotationY={Math.PI * 0.88}
            bodyColor="#f5f3ee"
            isSuv
            headlightMat={headlightMat}
            taillightMat={taillightMat}
            contactShadowTex={contactShadowTex}
          />
        }
      />
      {/* 2. Bronze/champagne sedan approaching cleanly dead-center on the dedicated INBOUND right-hand lane */}
      <GltfVehicleSlot
        url={ASSET_MANIFEST.models.luxurySedan}
        position={[4.3, 0.045, 53.5]}
        rotationY={Math.PI}
        targetLength={4.75}
        bodyColor="#a88e68"
        fallback={
          <LuxuryCar
            position={[4.3, 0.045, 53.5]}
            rotationY={Math.PI}
            bodyColor="#a88e68"
            headlightMat={headlightMat}
            taillightMat={taillightMat}
            contactShadowTex={contactShadowTex}
          />
        }
      />
      {/* 3. Obsidian dark sedan stopped gracefully in the dedicated porte-cochère drop-off lane facing exit */}
      <GltfVehicleSlot
        url={ASSET_MANIFEST.models.luxurySedan}
        position={[1.8, 0.045, 16.0]}
        rotationY={-Math.PI * 0.5}
        targetLength={4.75}
        bodyColor="#151c28"
        fallback={
          <LuxuryCar
            position={[1.8, 0.045, 16.0]}
            rotationY={-Math.PI * 0.5}
            bodyColor="#151c28"
            headlightMat={headlightMat}
            taillightMat={taillightMat}
            contactShadowTex={contactShadowTex}
          />
        }
      />

      {/* Subtle Arrival hotspots: invisible by default, smooth pinpoint + label on hover or selection/tap */}
      {viewMode === 'arrival' && !bookingOpen && (
        <>
          <Html position={[-0.6, 3.1, 11.1]} center style={{ pointerEvents: 'auto' }}>
            <HotspotPin
              variant="arrival"
              number=""
              label="Entrance"
              isActive={arrivalIndicatorShown && arrivalSpot === 'entrance'}
              isHighlighted={hoveredArrivalSpot === 'entrance'}
              onHoverChange={(h) => setHoveredArrivalSpot(h ? 'entrance' : null)}
              onClick={() => setArrivalSpot('entrance')}
            />
          </Html>
          <Html position={[-0.6, 2.25, 30.5]} center style={{ pointerEvents: 'auto' }}>
            <HotspotPin
              variant="arrival"
              number=""
              label="Fountain court"
              isActive={arrivalIndicatorShown && arrivalSpot === 'fountain'}
              isHighlighted={hoveredArrivalSpot === 'fountain'}
              onHoverChange={(h) => setHoveredArrivalSpot(h ? 'fountain' : null)}
              onClick={() => setArrivalSpot('fountain')}
            />
          </Html>
          <Html position={[-9.2, 5.45, 15.8]} center style={{ pointerEvents: 'auto' }}>
            <HotspotPin
              variant="arrival"
              number=""
              label="Porte-cochère"
              isActive={arrivalIndicatorShown && arrivalSpot === 'porte-cochere'}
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
