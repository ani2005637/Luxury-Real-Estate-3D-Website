import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getAsphaltBumpTexture,
  getAsphaltTexture,
  getCityFacadeTextures,
  getGrassBumpTexture,
  getGrassTexture,
  getLeafSprayTexture,
  getPoolTileTexture,
  getTravertineBumpTexture,
  getTravertineTexture,
} from '../../utils/proceduralTextures';
import { ASSET_MANIFEST } from '../../config/assets';
import { GltfTreeGroup, SkylineBackdropRing } from './ModelSlots';
import { useAppStore } from '../../store/useAppStore';
import { createTimeOfDayState, sampleTimeOfDay } from '../../utils/timeOfDay';

export const ROUNDABOUT_CENTER_X = -0.6;
export const ROUNDABOUT_CENTER_Z = 30.5;
export const FOUNTAIN_BASIN_RADIUS = 2.85; // ~34% smaller than Round 3 (4.35 m) & ~66% smaller than original (8.4 m)!
export const FOUNTAIN_ISLAND_RADIUS = 3.65; // Diameter 7.3 m — massive 12.35 m clear road loop!
export const ROUNDABOUT_OUTER_RADIUS = 16.0;

function makeSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Minimal, strictly curated architectural trees (~30 total — 45% fewer than Round 3, ZERO forest!).
 * Every tree sits inside a crisp stone sidewalk grate or framed courtyard garden bed.
 */
function CuratedCampusTrees() {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const canopyRef = useRef<THREE.InstancedMesh>(null);
  const leafTex = useMemo(() => getLeafSprayTexture(), []);

  const tuftsPerTree = 7;
  const treeData = useMemo(() => {
    const rand = makeSeededRandom(9012);
    const items: Array<{ x: number; z: number; scale: number; tint: number; seed: number }> = [];
    const push = (x: number, z: number, scale: number) => {
      items.push({ x, z, scale, tint: rand(), seed: rand() * Math.PI * 2 });
    };

    // Symmetrical boulevard sidewalk trees along wide divided entry/exit road (clear of Arrival sightline!)
    for (let z = 62; z <= 84; z += 11) {
      push(-15.5, z, 0.94);
      push(14.3, z, 0.94);
    }

    // Framed courtyard garden specimen trees flanking east & west campus terraces
    const courtyard: Array<[number, number, number]> = [
      [-34, 18, 1.05],
      [-34, 4, 1.02],
      [-34, -12, 1.0],
      [33, 18, 1.05],
      [33, 4, 1.02],
      [33, -12, 1.0],
      [-26, 46, 0.88],
      [25, 46, 0.88],
      [-22, -26, 1.06],
      [-8, -28, 1.02],
      [8, -28, 1.08],
      [22, -26, 1.0],
    ];
    courtyard.forEach(([x, z, s]) => push(x, z, s));

    // Neat street trees lining the front urban avenue (z = 107.2)
    [-68, -42, 41, 67].forEach((x) => push(x, 107.2, 0.95));

    // Rear perimeter terrace corners
    [-46, -24, 24, 46].forEach((x) => push(x, -41.5, 0.92));

    return items;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    if (!trunkRef.current || !canopyRef.current) return;

    let ci = 0;
    const palette = ['#355829', '#436a33', '#4e753c', '#2d4d22', '#3d622f'];
    treeData.forEach((t, i) => {
      dummy.position.set(t.x, 2.1 * t.scale, t.z);
      dummy.rotation.set(0, t.seed, 0);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      trunkRef.current!.setMatrixAt(i, dummy.matrix);

      const offsets: Array<[number, number, number, number]> = [
        [0, 5.2, 0, 0.85],
        [1.2, 4.45, 0.8, 0.68],
        [-1.15, 4.6, -0.7, 0.72],
        [0.3, 4.35, -1.2, 0.64],
        [-0.8, 4.85, 1.05, 0.66],
        [1.35, 4.9, -0.4, 0.58],
        [-0.18, 5.55, 0.22, 0.54],
      ];
      offsets.forEach(([ox, oy, oz, sc], k) => {
        const rx = ox * Math.cos(t.seed) - oz * Math.sin(t.seed);
        const rz = ox * Math.sin(t.seed) + oz * Math.cos(t.seed);
        dummy.position.set(t.x + rx * t.scale, oy * t.scale, t.z + rz * t.scale);
        dummy.rotation.set(k * 0.35, t.seed + k, k * 0.18);
        dummy.scale.set(t.scale * sc * 1.12, t.scale * sc * 0.78, t.scale * sc * 0.98);
        dummy.updateMatrix();
        canopyRef.current!.setMatrixAt(ci, dummy.matrix);
        color.set(palette[(Math.floor(t.tint * 10) + k) % palette.length]);
        canopyRef.current!.setColorAt(ci, color);
        ci++;
      });
    });

    trunkRef.current.instanceMatrix.needsUpdate = true;
    canopyRef.current.instanceMatrix.needsUpdate = true;
    if (canopyRef.current.instanceColor) canopyRef.current.instanceColor.needsUpdate = true;
  }, [treeData]);

  const hasGltfBroadleaf = ASSET_MANIFEST.models.broadleafTrees.some(Boolean);
  const gltfPlacements = useMemo(
    () => treeData.map((t) => ({ x: t.x, z: t.z, scale: t.scale, rotY: t.seed })),
    [treeData]
  );

  return (
    <group name="landscape-trees">
      {/* Subtle stone tree planter grates at each curated urban tree base */}
      {treeData.map((t, i) => (
        <mesh key={`grate-${i}`} position={[t.x, 0.085, t.z]} receiveShadow>
          <boxGeometry args={[2.1, 0.08, 2.1]} />
          <meshStandardMaterial color="#cdc4b5" roughness={0.86} />
        </mesh>
      ))}
      {hasGltfBroadleaf ? (
        <GltfTreeGroup
          urls={ASSET_MANIFEST.models.broadleafTrees}
          placements={gltfPlacements}
          targetHeight={7.6}
        />
      ) : (
        <>
          <instancedMesh ref={trunkRef} args={[undefined, undefined, treeData.length]} castShadow receiveShadow>
            <cylinderGeometry args={[0.14, 0.25, 4.3, 8]} />
            <meshStandardMaterial color="#3c2f23" roughness={0.96} />
          </instancedMesh>
          <instancedMesh
            ref={canopyRef}
            args={[undefined, undefined, treeData.length * tuftsPerTree]}
            castShadow
            receiveShadow
          >
            <planeGeometry args={[3.2, 3.0]} />
            <meshStandardMaterial
              map={leafTex}
              color="#ffffff"
              alphaTest={0.35}
              side={THREE.DoubleSide}
              roughness={0.88}
            />
          </instancedMesh>
        </>
      )}
    </group>
  );
}

/**
 * Real urban city blocks with solid architectural rooftops (NO windows wrapped onto horizontal roofs!),
 * rooftop parapets/HVAC penthouses, stepped podiums, and naturally spaced commercial/residential districts.
 */
function UrbanCityNeighborhood() {
  const glassRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);
  const spireRef = useRef<THREE.InstancedMesh>(null);
  const beaconRef = useRef<THREE.InstancedMesh>(null);
  const glassMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const beaconMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const todRef = useRef(createTimeOfDayState());
  const { map, emissiveMap } = useMemo(() => getCityFacadeTextures(), []);

  // Multi-material array: 4 vertical windowed walls, 1 solid gravel/slate roof, 1 solid base!
  const roofMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#7d838a', roughness: 0.92, metalness: 0.08 }),
    []
  );
  const facadeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map,
        emissiveMap,
        emissive: '#e8c492',
        emissiveIntensity: 0.02,
        roughness: 0.65,
        metalness: 0.16,
      }),
    [map, emissiveMap]
  );
  // BoxGeometry face order: +x, -x, +y (top roof!), -y (bottom), +z, -z
  const blockMaterials = useMemo(
    () => [facadeMat, facadeMat, roofMat, roofMat, facadeMat, facadeMat],
    [facadeMat, roofMat]
  );

  useEffect(() => {
    return () => {
      roofMat.dispose();
      facadeMat.dispose();
    };
  }, [roofMat, facadeMat]);

  const { glassTowers, neighbors } = useMemo(() => {
    const rand = makeSeededRandom(6123);
    const glass: Array<{ x: number; z: number; w: number; d: number; h: number; rot: number; hasCrown: boolean; hasSpire: boolean; shade: string }> = [];
    const glassShades = ['#c6d6e6', '#a9bfd4', '#8ea6bd', '#b4c6d8', '#7d95ad'];

    // Natural distant skyline clusters separated by open horizon corridors
    const districts: Array<{ cx: number; cz: number; sx: number; sz: number; count: number; hBoost: number }> = [
      { cx: -155, cz: -155, sx: 62, sz: 44, count: 14, hBoost: 1.15 },
      { cx: -20, cz: -215, sx: 66, sz: 38, count: 15, hBoost: 1.24 },
      { cx: 145, cz: -160, sx: 64, sz: 42, count: 14, hBoost: 1.1 },
      { cx: -200, cz: -10, sx: 40, sz: 62, count: 10, hBoost: 0.8 },
      { cx: 195, cz: -5, sx: 42, sz: 60, count: 10, hBoost: 0.82 },
    ];
    districts.forEach((d) => {
      for (let i = 0; i < d.count; i++) {
        const h = (26 + rand() * 44) * d.hBoost;
        glass.push({
          x: d.cx + (rand() - 0.5) * d.sx * 2,
          z: d.cz + (rand() - 0.5) * d.sz * 2,
          w: 10 + rand() * 9.5,
          d: 10 + rand() * 9.5,
          h,
          rot: Math.floor(rand() * 2) * (Math.PI * 0.5) + (rand() - 0.5) * 0.12,
          hasCrown: rand() > 0.3,
          hasSpire: h > 46 && rand() > 0.45,
          shade: glassShades[Math.floor(rand() * glassShades.length)],
        });
      }
    });

    // Structured neighbouring urban residential & boutique commercial buildings framing our city block!
    const nbrTuples: Array<[number, number, number, number, number, boolean]> = [
      // West city block across x = -56 side street
      [-86, 66, 28, 22, 13.5, true],
      [-86, 30, 26, 24, 18.0, true],
      [-86, -12, 28, 22, 15.0, false],
      [-122, 66, 28, 24, 21.0, true],
      [-124, 28, 26, 22, 16.5, true],
      [-122, -14, 30, 24, 24.0, true],
      // East city block across x = +55 side street
      [85, 66, 28, 22, 14.0, true],
      [85, 30, 26, 24, 20.5, true],
      [85, -12, 28, 22, 16.0, false],
      [122, 66, 28, 24, 22.0, true],
      [124, 28, 26, 22, 17.5, true],
      [122, -14, 30, 24, 26.0, true],
      // South frontage across z = 96 main city avenue
      [-48, 128, 34, 20, 14.5, true],
      [48, 128, 34, 20, 16.0, true],
      [-98, 128, 30, 20, 19.0, true],
      [98, 128, 30, 20, 18.0, true],
      // North rear block across z = -48 street (stepped height framing behind twin tower!)
      [-68, -82, 30, 22, 18.5, true],
      [-18, -88, 32, 22, 22.0, true],
      [34, -84, 30, 22, 19.5, true],
      [82, -82, 28, 22, 17.0, false],
    ];
    const nbr = nbrTuples.map(([x, z, w, d, h, hasTopPenthouse]) => ({
      x,
      z,
      w,
      d,
      h,
      hasTopPenthouse,
    }));

    return { glassTowers: glass, neighbors: nbr };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    if (!glassRef.current || !crownRef.current || !spireRef.current || !beaconRef.current) return;

    let ci = 0;
    let si = 0;
    glassTowers.forEach((b, i) => {
      dummy.position.set(b.x, b.h * 0.5 - 1.5, b.z);
      dummy.rotation.set(0, b.rot, 0);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      glassRef.current!.setMatrixAt(i, dummy.matrix);
      color.set(b.shade);
      glassRef.current!.setColorAt(i, color);

      if (b.hasCrown) {
        dummy.position.set(b.x, b.h + 1.2, b.z);
        dummy.scale.set(b.w * 0.64, 5.8, b.d * 0.64);
        dummy.updateMatrix();
        crownRef.current!.setMatrixAt(ci++, dummy.matrix);
      }
      if (b.hasSpire) {
        const sy = b.hasCrown ? b.h + 7.6 : b.h + 3.2;
        dummy.position.set(b.x, sy, b.z);
        dummy.scale.set(0.36, 9.6, 0.36);
        dummy.updateMatrix();
        spireRef.current!.setMatrixAt(si, dummy.matrix);

        dummy.position.set(b.x, sy + 4.8, b.z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        beaconRef.current!.setMatrixAt(si, dummy.matrix);
        si++;
      }
    });
    crownRef.current.count = ci;
    spireRef.current.count = si;
    beaconRef.current.count = si;
    glassRef.current.instanceMatrix.needsUpdate = true;
    crownRef.current.instanceMatrix.needsUpdate = true;
    spireRef.current.instanceMatrix.needsUpdate = true;
    beaconRef.current.instanceMatrix.needsUpdate = true;
    if (glassRef.current.instanceColor) glassRef.current.instanceColor.needsUpdate = true;
  }, [glassTowers]);

  useFrame(({ clock }) => {
    const tod = sampleTimeOfDay(useAppStore.getState().timeOfDay, todRef.current);
    const glow = THREE.MathUtils.smoothstep(tod.nightFactor, 0.15, 0.9);
    if (glassMatRef.current) glassMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.03, 1.05, glow);
    facadeMat.emissiveIntensity = THREE.MathUtils.lerp(0.02, 0.56, glow);
    if (beaconMatRef.current) {
      const blink = Math.sin(clock.getElapsedTime() * 2.2) > 0.25 ? 1.9 : 0.35;
      beaconMatRef.current.emissiveIntensity = glow * blink;
    }
  });

  return (
    <group name="urban-city-neighborhood">
      {/* Neighboring urban buildings with real multi-material solid roofs, parapets & HVAC penthouses */}
      {neighbors.map((b, i) => (
        <group key={`nbr-${i}`} position={[b.x, 0, b.z]}>
          {/* Solid stone sidewalk parcel pad beneath each urban building */}
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <boxGeometry args={[b.w + 8, 0.08, b.d + 8]} />
            <meshStandardMaterial color="#b4afa6" roughness={0.86} />
          </mesh>
          {/* Main building mass with solid gravel roof (NO windows on top!) */}
          <mesh position={[0, b.h * 0.5, 0]} material={blockMaterials} castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
          </mesh>
          {/* Subtle limestone parapet rim wrapping rooftop */}
          <mesh position={[0, b.h + 0.35, 0]}>
            <boxGeometry args={[b.w + 0.45, 0.7, b.d + 0.45]} />
            <meshStandardMaterial color="#c9c2b6" roughness={0.78} />
          </mesh>
          <mesh position={[0, b.h + 0.36, 0]}>
            <boxGeometry args={[b.w - 1.2, 0.72, b.d - 1.2]} />
            <meshStandardMaterial color="#6e737a" roughness={0.94} />
          </mesh>
          {b.hasTopPenthouse && (
            <mesh position={[b.w * 0.14, b.h + 1.85, -b.d * 0.1]}>
              <boxGeometry args={[b.w * 0.4, 2.4, b.d * 0.42]} />
              <meshStandardMaterial color="#898f96" roughness={0.8} />
            </mesh>
          )}
        </group>
      ))}

      {/* Distant commercial skyline districts */}
      <instancedMesh ref={glassRef} args={[undefined, undefined, glassTowers.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          ref={glassMatRef}
          map={map}
          emissiveMap={emissiveMap}
          emissive="#f2ca94"
          emissiveIntensity={0.04}
          roughness={0.44}
          metalness={0.46}
        />
      </instancedMesh>
      <instancedMesh ref={crownRef} args={[undefined, undefined, glassTowers.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#8f9aa6" roughness={0.55} metalness={0.35} />
      </instancedMesh>
      <instancedMesh ref={spireRef} args={[undefined, undefined, glassTowers.length]}>
        <cylinderGeometry args={[0.14, 0.55, 1, 6]} />
        <meshStandardMaterial color="#7d8996" roughness={0.4} metalness={0.6} />
      </instancedMesh>
      <instancedMesh ref={beaconRef} args={[undefined, undefined, glassTowers.length]}>
        <sphereGeometry args={[0.42, 6, 6]} />
        <meshStandardMaterial
          ref={beaconMatRef}
          color="#ff5a4f"
          emissive="#ff3b30"
          emissiveIntensity={0}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

/**
 * Architectural street & boulevard bollard lights flanking the wide entry road & roundabout.
 */
function BoulevardLights() {
  const postRef = useRef<THREE.InstancedMesh>(null);
  const bulbRef = useRef<THREE.InstancedMesh>(null);
  const bulbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const todRef = useRef(createTimeOfDayState());

  const positions = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let z = 49.5; z <= 82.5; z += 11) {
      pts.push([ROUNDABOUT_CENTER_X, z]);
      pts.push([ROUNDABOUT_CENTER_X - 11.2, z]);
      pts.push([ROUNDABOUT_CENTER_X + 11.2, z]);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const bx = ROUNDABOUT_CENTER_X + Math.cos(a) * 16.75;
      const bz = ROUNDABOUT_CENTER_Z + Math.sin(a) * 16.75;
      if (bz < 22.5 || (bz > 42 && Math.abs(bx - ROUNDABOUT_CENTER_X) < 12.2)) continue;
      pts.push([bx, bz]);
    }
    return pts;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (!postRef.current || !bulbRef.current) return;
    positions.forEach(([x, z], i) => {
      dummy.position.set(x, 0.56, z);
      dummy.updateMatrix();
      postRef.current!.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 1.15, z);
      dummy.updateMatrix();
      bulbRef.current!.setMatrixAt(i, dummy.matrix);
    });
    postRef.current.instanceMatrix.needsUpdate = true;
    bulbRef.current.instanceMatrix.needsUpdate = true;
  }, [positions]);

  useFrame(() => {
    if (!bulbMatRef.current) return;
    const tod = sampleTimeOfDay(useAppStore.getState().timeOfDay, todRef.current);
    const glow = THREE.MathUtils.smoothstep(tod.nightFactor, 0.15, 0.85);
    bulbMatRef.current.emissiveIntensity = glow * 2.15;
  });

  return (
    <group name="boulevard-lights">
      <instancedMesh ref={postRef} args={[undefined, undefined, positions.length]}>
        <cylinderGeometry args={[0.08, 0.11, 1.12, 8]} />
        <meshStandardMaterial color="#2b2621" roughness={0.52} metalness={0.62} />
      </instancedMesh>
      <instancedMesh ref={bulbRef} args={[undefined, undefined, positions.length]}>
        <sphereGeometry args={[0.14, 8, 8]} />
        <meshStandardMaterial
          ref={bulbMatRef}
          color="#ffe6ba"
          emissive="#ffbe63"
          emissiveIntensity={0}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

/**
 * Painted directional traffic arrows making entry, counterclockwise circulation & exit unmistakable from aerial view.
 */
function RoadArrow({ x, z, rotY, mat }: { x: number; z: number; rotY: number; mat: THREE.Material }) {
  const headGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.72);
    s.lineTo(-0.66, -0.45);
    s.lineTo(0.66, -0.45);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  useEffect(() => () => headGeo.dispose(), [headGeo]);

  return (
    <group position={[x, 0.058, z]} rotation={[0, rotY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat}>
        <planeGeometry args={[0.36, 1.55]} />
      </mesh>
      <mesh geometry={headGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1.1]} material={mat} />
    </group>
  );
}

function RoadMarkings() {
  const dashCount = 24;
  const dashIndices = useMemo(() => Array.from({ length: dashCount }, (_, i) => i), []);
  const roadMarkMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#eae4d8',
        roughness: 0.85,
        transparent: true,
        opacity: 0.76,
      }),
    []
  );

  useEffect(() => () => roadMarkMat.dispose(), [roadMarkMat]);

  return (
    <group name="road-markings">
      {/* Roundabout inner & outer solid edge lines */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.056, ROUNDABOUT_CENTER_Z]} material={roadMarkMat}>
        <ringGeometry args={[FOUNTAIN_ISLAND_RADIUS + 0.35, FOUNTAIN_ISLAND_RADIUS + 0.52, 56]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.056, ROUNDABOUT_CENTER_Z]} material={roadMarkMat}>
        <ringGeometry args={[ROUNDABOUT_OUTER_RADIUS - 0.52, ROUNDABOUT_OUTER_RADIUS - 0.35, 64]} />
      </mesh>

      {/* Roundabout dashed center-lane divider at r = 9.8 m */}
      {dashIndices.map((i) => {
        const a = (i / dashCount) * Math.PI * 2;
        return (
          <mesh
            key={`rd-${i}`}
            rotation={[-Math.PI / 2, 0, -a]}
            position={[ROUNDABOUT_CENTER_X + Math.cos(a) * 9.8, 0.056, ROUNDABOUT_CENTER_Z + Math.sin(a) * 9.8]}
            material={roadMarkMat}
          >
            <planeGeometry args={[0.16, 1.5]} />
          </mesh>
        );
      })}

      {/* Main cross-street avenue dashed centerline */}
      {Array.from({ length: 24 }, (_, i) => -120 + i * 10.5).map((x) => (
        <mesh key={`av-${x}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.056, 96]} material={roadMarkMat}>
          <planeGeometry args={[4.6, 0.22]} />
        </mesh>
      ))}

      {/* Wide divided boulevard lane lines (7.4 m inbound + 3.6 m median + 7.4 m outbound) */}
      {[-9.3, -1.95, 1.95, 9.3].map((ox) => (
        <mesh key={`bl-${ox}`} rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X + ox, 0.056, 68]} material={roadMarkMat}>
          <planeGeometry args={[0.18, 40]} />
        </mesh>
      ))}

      {/* Pedestrian zebra crosswalks across both boulevard lanes */}
      {[-8.0, -6.7, -5.4, -4.1, -2.8, 2.8, 4.1, 5.4, 6.7, 8.0].map((zx) => (
        <mesh key={`cw-${zx}`} rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X + zx, 0.057, 47.4]} material={roadMarkMat}>
          <planeGeometry args={[0.58, 2.6]} />
        </mesh>
      ))}

      {/* Crosswalk across porte-cochère drop-off linking fountain walk straight to revolving door */}
      {[-1.7, -0.6, 0.5, 1.6].map((dx) => (
        <mesh key={`pcw-${dx}`} rotation={[-Math.PI / 2, 0, 0]} position={[dx, 0.057, 21.8]} material={roadMarkMat}>
          <planeGeometry args={[0.52, 2.2]} />
        </mesh>
      ))}

      {/* Clear painted directional arrows showing INBOUND ↑, CCW LOOP ↺, and OUTBOUND ↓ */}
      <RoadArrow x={ROUNDABOUT_CENTER_X + 5.6} z={64} rotY={0} mat={roadMarkMat} />
      <RoadArrow x={ROUNDABOUT_CENTER_X + 5.6} z={76} rotY={0} mat={roadMarkMat} />
      <RoadArrow x={ROUNDABOUT_CENTER_X - 5.6} z={64} rotY={Math.PI} mat={roadMarkMat} />
      <RoadArrow x={ROUNDABOUT_CENTER_X - 5.6} z={76} rotY={Math.PI} mat={roadMarkMat} />
      <RoadArrow x={ROUNDABOUT_CENTER_X + 10.6} z={30.5} rotY={0.05} mat={roadMarkMat} />
      <RoadArrow x={ROUNDABOUT_CENTER_X - 10.6} z={30.5} rotY={Math.PI - 0.05} mat={roadMarkMat} />
    </group>
  );
}

export function Environment() {
  const grassTex = useMemo(() => getGrassTexture(), []);
  const grassBump = useMemo(() => getGrassBumpTexture(), []);
  const asphaltTex = useMemo(() => getAsphaltTexture(), []);
  const asphaltBump = useMemo(() => getAsphaltBumpTexture(), []);
  const travTex = useMemo(() => getTravertineTexture(), []);
  const travBump = useMemo(() => getTravertineBumpTexture(), []);
  const poolTileTex = useMemo(() => getPoolTileTexture(), []);

  return (
    <group name="site-environment">
      {/* Dark neutral urban city ground base (NO vast empty green field!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[580, 72]} />
        <meshStandardMaterial color="#676d73" roughness={0.96} />
      </mesh>

      {/* Architectural campus travertine stone plinth covering our entire residential block (x=-50..+49, z=-42..+87) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.022, 22]} receiveShadow>
        <planeGeometry args={[99, 130]} />
        <meshStandardMaterial
          map={travTex}
          bumpMap={travBump}
          bumpScale={0.03}
          color="#d7d0c3"
          roughness={0.82}
        />
      </mesh>

      {/* Low perimeter stone boundary walls defining the luxury residential campus edge */}
      {[
        { x: -49.5, z: 22, w: 0.9, d: 128 },
        { x: 48.3, z: 22, w: 0.9, d: 128 },
        { x: -30.5, z: 86.2, w: 38, d: 0.9 },
        { x: 29.3, z: 86.2, w: 38, d: 0.9 },
        { x: -0.6, z: -42.5, w: 98, d: 0.9 },
      ].map((w, i) => (
        <mesh key={`wall-${i}`} position={[w.x, 0.52, w.z]} castShadow receiveShadow>
          <boxGeometry args={[w.w, 1.04, w.d]} />
          <meshStandardMaterial color="#cbc2b2" roughness={0.78} />
        </mesh>
      ))}

      {/* Structured manicured courtyard garden lawns inside crisp stone frames (NOT empty fields!) */}
      {[
        { x: -31, z: 65, w: 22, d: 28 },
        { x: 29.8, z: 65, w: 22, d: 28 },
        { x: -35, z: 2, w: 20, d: 34 },
        { x: 33.8, z: 2, w: 20, d: 34 },
        { x: -0.6, z: -26, w: 68, d: 20 },
      ].map((lawn, i) => (
        <group key={`parterre-${i}`} position={[lawn.x, 0, lawn.z]}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <boxGeometry args={[lawn.w + 1.4, 0.12, lawn.d + 1.4]} />
            <meshStandardMaterial color="#d2c9b9" roughness={0.78} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.128, 0]} receiveShadow>
            <planeGeometry args={[lawn.w, lawn.d]} />
            <meshStandardMaterial map={grassTex} bumpMap={grassBump} bumpScale={0.05} color="#d6ddcd" roughness={0.94} />
          </mesh>
        </group>
      ))}

      {/* Architectural poolside amenity deck on west flank (replaces bare lawn) */}
      <group position={[-35, 0.14, 2]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[12, 22]} />
          <meshPhysicalMaterial color="#1f7b8e" roughness={0.05} metalness={0.22} clearcoat={0.95} />
        </mesh>
        {[-3.5, 0, 3.5].map((lz) => (
          <mesh key={lz} position={[7.4, 0.16, lz]} castShadow>
            <boxGeometry args={[1.4, 0.24, 2.2]} />
            <meshStandardMaterial color="#e8e0d3" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Low manicured evergreen hedge borders */}
      {[
        { x: ROUNDABOUT_CENTER_X, z: 65.5, w: 1.85, d: 33.0, h: 0.44 },
        { x: -16.8, z: 65, w: 0.85, d: 28, h: 0.5 },
        { x: 15.6, z: 65, w: 0.85, d: 28, h: 0.5 },
        { x: -31, z: 80.5, w: 22, d: 0.9, h: 0.5 },
        { x: 29.8, z: 80.5, w: 22, d: 0.9, h: 0.5 },
      ].map((h, i) => (
        <mesh key={`hedge-${i}`} position={[h.x, h.h * 0.5 + 0.08, h.z]} castShadow receiveShadow>
          <boxGeometry args={[h.w, h.h, h.d]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#315229' : '#3a5d30'} roughness={0.94} />
        </mesh>
      ))}

      {/* =================================================================
          FULL CONNECTED URBAN ROAD GRID & LUXURY ARRIVAL CIRCULATION
         ================================================================= */}
      <group name="arrival-road-system">
        {/* Main front city avenue (z = 88..104) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.036, 96]} receiveShadow>
          <planeGeometry args={[520, 16]} />
          <meshStandardMaterial map={asphaltTex} bumpMap={asphaltBump} bumpScale={0.04} color="#4e5259" roughness={0.86} />
        </mesh>
        {/* Rear urban street (z = -48) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.036, -49]} receiveShadow>
          <planeGeometry args={[520, 12]} />
          <meshStandardMaterial map={asphaltTex} bumpMap={asphaltBump} bumpScale={0.04} color="#4e5259" roughness={0.86} />
        </mesh>
        {/* Left & Right north-south urban neighborhood avenues framing our city block! */}
        {[-57, 55.8].map((sx) => (
          <mesh key={`ns-${sx}`} rotation={[-Math.PI / 2, 0, 0]} position={[sx, 0.036, 24]} receiveShadow>
            <planeGeometry args={[12.5, 162]} />
            <meshStandardMaterial map={asphaltTex} bumpMap={asphaltBump} bumpScale={0.04} color="#4e5259" roughness={0.86} />
          </mesh>
        ))}

        {/* Wide divided entrance & exit boulevard (20.4 m asphalt + median) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.04, 65.5]} receiveShadow>
          <planeGeometry args={[19.2, 46.5]} />
          <meshStandardMaterial map={asphaltTex} bumpMap={asphaltBump} bumpScale={0.04} color="#4e5259" roughness={0.86} />
        </mesh>
        {/* Flared apron connecting boulevard seamlessly into circular roundabout */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.041, 43.2]} receiveShadow>
          <planeGeometry args={[24.8, 9.6]} />
          <meshStandardMaterial map={asphaltTex} bumpMap={asphaltBump} bumpScale={0.04} color="#4e5259" roughness={0.86} />
        </mesh>

        {/* Raised stone median island dividing INBOUND (+X) and OUTBOUND (-X) lanes */}
        <group position={[ROUNDABOUT_CENTER_X, 0, 65.5]}>
          <mesh position={[0, 0.075, 0]} receiveShadow castShadow>
            <boxGeometry args={[3.6, 0.15, 34.0]} />
            <meshStandardMaterial map={travTex} color="#d9d1c3" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.075, -17.0]} receiveShadow>
            <cylinderGeometry args={[1.8, 1.8, 0.15, 24]} />
            <meshStandardMaterial map={travTex} color="#d9d1c3" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.075, 17.0]} receiveShadow>
            <cylinderGeometry args={[1.8, 1.8, 0.15, 24]} />
            <meshStandardMaterial map={travTex} color="#d9d1c3" roughness={0.78} />
          </mesh>
        </group>

        {/* Wide 12.35 m circular driveway around the smaller fountain (r = 3.65..16.0 m) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.042, ROUNDABOUT_CENTER_Z]} receiveShadow>
          <circleGeometry args={[ROUNDABOUT_OUTER_RADIUS, 64]} />
          <meshStandardMaterial map={asphaltTex} bumpMap={asphaltBump} bumpScale={0.04} color="#52565e" roughness={0.86} />
        </mesh>
        {/* Subtle stone curb rim around outer roundabout edge */}
        <mesh position={[ROUNDABOUT_CENTER_X, 0.085, ROUNDABOUT_CENTER_Z]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
          <torusGeometry args={[ROUNDABOUT_OUTER_RADIUS + 0.16, 0.22, 6, 64]} />
          <meshStandardMaterial color="#d8d0c1" roughness={0.76} />
        </mesh>

        {/* Dedicated porte-cochère drop-off slip lane (distinct warm charcoal granite apron!) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.043, 17.5]} receiveShadow>
          <planeGeometry args={[33.6, 9.6]} />
          <meshStandardMaterial map={asphaltTex} bumpMap={asphaltBump} bumpScale={0.04} color="#565b63" roughness={0.86} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.048, 15.8]} receiveShadow>
          <planeGeometry args={[26.5, 5.2]} />
          <meshStandardMaterial map={travTex} color="#9e9991" roughness={0.76} />
        </mesh>

        {/* Raised pale travertine entrance pedestrian plaza directly in front of the lobby */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.075, 6.2]} receiveShadow>
          <planeGeometry args={[52, 13.6]} />
          <meshStandardMaterial map={travTex} bumpMap={travBump} bumpScale={0.03} color="#dfd7c9" roughness={0.74} />
        </mesh>
        <mesh position={[ROUNDABOUT_CENTER_X, 0.09, 12.9]} receiveShadow>
          <boxGeometry args={[38, 0.14, 0.34]} />
          <meshStandardMaterial color="#cec4b2" roughness={0.72} />
        </mesh>
        {[-3.4, 2.2].map((ax) => (
          <mesh key={ax} rotation={[-Math.PI / 2, 0, 0]} position={[ax, 0.082, 11.4]}>
            <planeGeometry args={[0.16, 2.8]} />
            <meshStandardMaterial color="#8c6945" roughness={0.46} metalness={0.62} />
          </mesh>
        ))}

        <RoadMarkings />

        {/* UNDERSTATED COMPACT FOUNTAIN ISLAND (r = 3.65 m kerb, r = 2.85 m basin — 66% smaller than original!) */}
        <group position={[ROUNDABOUT_CENTER_X, 0, ROUNDABOUT_CENTER_Z]} name="fountain-island">
          <mesh position={[0, 0.11, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[FOUNTAIN_ISLAND_RADIUS, FOUNTAIN_ISLAND_RADIUS + 0.16, 0.22, 48]} />
            <meshStandardMaterial map={travTex} color="#e2d9ca" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
            <torusGeometry args={[3.22, 0.24, 8, 48]} />
            <meshStandardMaterial color="#34562a" roughness={0.94} />
          </mesh>
          <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[FOUNTAIN_BASIN_RADIUS, FOUNTAIN_BASIN_RADIUS + 0.14, 0.38, 48]} />
            <meshStandardMaterial color="#ece4d6" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[FOUNTAIN_BASIN_RADIUS - 0.14, 0.18, 12, 48]} />
            <meshStandardMaterial color="#e6ddd0" roughness={0.42} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.415, 0]}>
            <circleGeometry args={[FOUNTAIN_BASIN_RADIUS - 0.26, 48]} />
            <meshStandardMaterial map={poolTileTex} color="#237e91" roughness={0.32} metalness={0.12} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.43, 0]}>
            <circleGeometry args={[FOUNTAIN_BASIN_RADIUS - 0.25, 48]} />
            <meshPhysicalMaterial
              color="#1b5e72"
              transparent
              opacity={0.48}
              roughness={0.05}
              metalness={0.22}
              reflectivity={0.95}
              clearcoat={1.0}
              clearcoatRoughness={0.04}
            />
          </mesh>
          <mesh position={[0, 0.62, 0]} castShadow>
            <cylinderGeometry args={[0.36, 0.56, 0.56, 20]} />
            <meshStandardMaterial color="#e0d6c6" roughness={0.48} />
          </mesh>
        </group>
      </group>

      <CuratedCampusTrees />
      <BoulevardLights />
      {ASSET_MANIFEST.skylineBackdrop ? (
        <SkylineBackdropRing url={ASSET_MANIFEST.skylineBackdrop} />
      ) : (
        <UrbanCityNeighborhood />
      )}
    </group>
  );
}
