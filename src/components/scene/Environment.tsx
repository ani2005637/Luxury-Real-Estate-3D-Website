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
export const FOUNTAIN_BASIN_RADIUS = 4.35; // ~48% smaller diameter than legacy 8.4 m basin!
export const FOUNTAIN_ISLAND_RADIUS = 5.4;
export const ROUNDABOUT_OUTER_RADIUS = 15.6;

function makeSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Curated architectural street & courtyard trees (reduced ~70% from legacy forest; zero random palms).
 * Placed strictly in neat boulevard rows, manicured lawn corners, and urban plaza framing.
 */
function StructuredLandscapeTrees() {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const canopyRef = useRef<THREE.InstancedMesh>(null);
  const leafTex = useMemo(() => getLeafSprayTexture(), []);

  const tuftsPerTree = 7;
  const treeData = useMemo(() => {
    const rand = makeSeededRandom(2026);
    const items: Array<{ x: number; z: number; scale: number; tint: number; seed: number }> = [];

    const push = (x: number, z: number, scale: number) => {
      items.push({ x, z, scale, tint: rand(), seed: rand() * Math.PI * 2 });
    };

    // Symmetrical boulevard rows flanking the divided entry/exit road sidewalks (set back cleanly from Arrival sightlines!)
    for (let z = 62; z <= 86; z += 12) {
      push(-14.6, z, 0.9 + rand() * 0.14);
      push(13.8, z, 0.9 + rand() * 0.14);
    }

    // Structured outer framing around the circular motorcourt corners (wide clear sightlines!)
    const courtCorners: Array<[number, number, number]> = [
      [-22.5, 22.0, 1.05],
      [-23.5, 36.0, 0.96],
      [-21.5, 44.5, 0.88],
      [21.8, 22.0, 1.02],
      [22.5, 36.0, 0.95],
      [21.5, 44.5, 0.9],
    ];
    courtCorners.forEach(([x, z, s]) => push(x, z, s));

    // Neat architectural pairs along the manicured podium flank gardens & rear park promenade
    const perimeter: Array<[number, number, number]> = [
      [-33, 14, 1.08],
      [-34, 0, 1.15],
      [-33, -15, 1.05],
      [32, 14, 1.08],
      [33, 0, 1.12],
      [32, -15, 1.02],
      [-22, -26, 1.1],
      [-8, -28, 1.05],
      [8, -28, 1.12],
      [22, -26, 1.0],
    ];
    perimeter.forEach(([x, z, s]) => push(x, z, s));

    // Avenue street trees lining the front urban boulevard (z = 106.5)
    for (let x = -76; x <= 76; x += 22) {
      if (Math.abs(x + 0.6) < 16) continue;
      push(x, 106.5, 0.95 + rand() * 0.18);
      push(x, 85.2, 0.88 + rand() * 0.15);
    }

    // Distant curated urban park accent clusters (sparse — NOT a forest!)
    const distant: Array<[number, number, number]> = [
      [-56, 36, 1.18],
      [-62, 46, 1.08],
      [-48, 60, 1.0],
      [54, 34, 1.16],
      [60, 48, 1.05],
      [48, 62, 1.0],
      [-64, -18, 1.15],
      [-72, -6, 1.05],
      [64, -22, 1.18],
      [72, -8, 1.02],
    ];
    distant.forEach(([x, z, s]) => push(x, z, s));

    return items;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    if (!trunkRef.current || !canopyRef.current) return;

    let ci = 0;
    const palette = ['#36582a', '#446a34', '#4e753c', '#2e4d23', '#3e6230'];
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
 * Varied urban city fabric: distinct tall glass commercial towers, stepped mid-rise limestone/charcoal
 * residential blocks, and wide low-rise neighborhood parcels arranged in natural clusters with open avenues.
 */
function UrbanCityDistricts() {
  const glassRef = useRef<THREE.InstancedMesh>(null);
  const midRiseRef = useRef<THREE.InstancedMesh>(null);
  const lowRiseRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);
  const spireRef = useRef<THREE.InstancedMesh>(null);
  const beaconRef = useRef<THREE.InstancedMesh>(null);
  const glassMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const midMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lowMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const beaconMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const todRef = useRef(createTimeOfDayState());
  const { map, emissiveMap } = useMemo(() => getCityFacadeTextures(), []);

  const { glassTowers, midRises, lowBlocks } = useMemo(() => {
    const rand = makeSeededRandom(4207);
    const glass: Array<{ x: number; z: number; w: number; d: number; h: number; rot: number; hasCrown: boolean; hasSpire: boolean; shade: string }> = [];
    const mid: Array<{ x: number; z: number; w: number; d: number; h: number; rot: number; shade: string }> = [];
    const low: Array<{ x: number; z: number; w: number; d: number; h: number; shade: string }> = [];

    const glassShades = ['#c6d6e6', '#a9bfd4', '#8ea6bd', '#b4c6d8', '#7d95ad'];
    const midShades = ['#cfc8bc', '#b7b3ab', '#9aa0a6', '#c5beb2', '#8f969e'];
    const lowShades = ['#d2cdc3', '#bbb6ad', '#a4a7aa', '#c9c3b8'];

    // Cluster 1..5 — distinct urban districts separated by clean skyline vistas (not a continuous wall!)
    const districts: Array<{ cx: number; cz: number; spreadX: number; spreadZ: number; count: number; hBoost: number }> = [
      { cx: -145, cz: -145, spreadX: 65, spreadZ: 45, count: 16, hBoost: 1.15 },
      { cx: -25, cz: -210, spreadX: 70, spreadZ: 42, count: 18, hBoost: 1.25 },
      { cx: 135, cz: -155, spreadX: 68, spreadZ: 48, count: 16, hBoost: 1.1 },
      { cx: -195, cz: -15, spreadX: 46, spreadZ: 68, count: 14, hBoost: 0.78 },
      { cx: 185, cz: -10, spreadX: 48, spreadZ: 65, count: 14, hBoost: 0.8 },
    ];

    districts.forEach((d) => {
      for (let i = 0; i < d.count; i++) {
        const x = d.cx + (rand() - 0.5) * d.spreadX * 2;
        const z = d.cz + (rand() - 0.5) * d.spreadZ * 2;
        const roll = rand();
        if (roll > 0.52) {
          const h = (28 + rand() * 44) * d.hBoost;
          glass.push({
            x,
            z,
            w: 9.5 + rand() * 9.5,
            d: 9.5 + rand() * 9.5,
            h,
            rot: Math.floor(rand() * 2) * (Math.PI * 0.5) + (rand() - 0.5) * 0.14,
            hasCrown: rand() > 0.32,
            hasSpire: h > 46 && rand() > 0.45,
            shade: glassShades[Math.floor(rand() * glassShades.length)],
          });
        } else {
          mid.push({
            x,
            z,
            w: 14 + rand() * 12,
            d: 11 + rand() * 9,
            h: (14 + rand() * 18) * d.hBoost,
            rot: (rand() - 0.5) * 0.1,
            shade: midShades[Math.floor(rand() * midShades.length)],
          });
        }
      }
    });

    // Structured low-rise urban neighborhood blocks framing east/west & far avenues (bridges tower into city!)
    const blockRows: Array<[number, number, number, number, number]> = [
      // West neighborhood parcels
      [-92, 68, 28, 18, 9.5],
      [-92, 34, 24, 18, 11.5],
      [-92, -4, 26, 20, 13.0],
      [-126, 72, 26, 16, 10.5],
      [-128, 36, 28, 20, 14.5],
      [-130, -2, 24, 22, 16.0],
      // East neighborhood parcels
      [92, 68, 28, 18, 10.0],
      [94, 34, 26, 20, 12.5],
      [92, -4, 24, 18, 14.0],
      [128, 72, 26, 18, 11.0],
      [130, 34, 28, 20, 15.0],
      [132, -4, 26, 22, 17.5],
      // South urban frontage across the main city avenue (behind viewer's approach!)
      [-52, 128, 32, 18, 10.5],
      [52, 128, 32, 18, 11.5],
      [-102, 128, 30, 18, 12.0],
      [102, 128, 30, 18, 13.0],
      // Rear transition mid-low blocks behind podium park
      [-62, -96, 30, 18, 13.0],
      [0, -108, 34, 20, 15.0],
      [62, -96, 30, 18, 14.0],
    ];
    blockRows.forEach(([x, z, w, d, h], i) => {
      low.push({ x, z, w, d, h, shade: lowShades[i % lowShades.length] });
    });

    return { glassTowers: glass, midRises: mid, lowBlocks: low };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (glassRef.current && crownRef.current && spireRef.current && beaconRef.current) {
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
          // Bottom sits tucked cleanly into roof (b.h - 1.5)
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
    }

    if (midRiseRef.current) {
      midRises.forEach((b, i) => {
        dummy.position.set(b.x, b.h * 0.5 - 1.0, b.z);
        dummy.rotation.set(0, b.rot, 0);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        midRiseRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(b.shade);
        midRiseRef.current!.setColorAt(i, color);
      });
      midRiseRef.current.instanceMatrix.needsUpdate = true;
      if (midRiseRef.current.instanceColor) midRiseRef.current.instanceColor.needsUpdate = true;
    }

    if (lowRiseRef.current) {
      lowBlocks.forEach((b, i) => {
        dummy.position.set(b.x, b.h * 0.5 - 0.5, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        lowRiseRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(b.shade);
        lowRiseRef.current!.setColorAt(i, color);
      });
      lowRiseRef.current.instanceMatrix.needsUpdate = true;
      if (lowRiseRef.current.instanceColor) lowRiseRef.current.instanceColor.needsUpdate = true;
    }
  }, [glassTowers, midRises, lowBlocks]);

  useFrame(({ clock }) => {
    const tod = sampleTimeOfDay(useAppStore.getState().timeOfDay, todRef.current);
    const glow = THREE.MathUtils.smoothstep(tod.nightFactor, 0.15, 0.9);
    if (glassMatRef.current) {
      glassMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.03, 1.05, glow);
    }
    if (midMatRef.current) {
      midMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.02, 0.68, glow);
    }
    if (lowMatRef.current) {
      lowMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.01, 0.45, glow);
    }
    if (beaconMatRef.current) {
      const blink = Math.sin(clock.getElapsedTime() * 2.2) > 0.25 ? 1.9 : 0.35;
      beaconMatRef.current.emissiveIntensity = glow * blink;
    }
  });

  return (
    <group name="urban-city-districts">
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
      <instancedMesh ref={midRiseRef} args={[undefined, undefined, midRises.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          ref={midMatRef}
          map={map}
          emissiveMap={emissiveMap}
          emissive="#e8c392"
          emissiveIntensity={0.02}
          roughness={0.68}
          metalness={0.14}
        />
      </instancedMesh>
      <instancedMesh ref={lowRiseRef} args={[undefined, undefined, lowBlocks.length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          ref={lowMatRef}
          map={map}
          emissiveMap={emissiveMap}
          emissive="#e5c190"
          emissiveIntensity={0.02}
          roughness={0.72}
          metalness={0.12}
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
 * Architectural street & boulevard bollard lights flanking the entry/exit lanes & median.
 */
function BoulevardLights() {
  const postRef = useRef<THREE.InstancedMesh>(null);
  const bulbRef = useRef<THREE.InstancedMesh>(null);
  const bulbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const todRef = useRef(createTimeOfDayState());

  const positions = useMemo(() => {
    const pts: Array<[number, number]> = [];
    // Center median low bollards
    for (let z = 48.5; z <= 81.5; z += 11) {
      pts.push([ROUNDABOUT_CENTER_X, z]);
    }
    // Outer sidewalk bollards lining inbound & outbound lanes
    for (let z = 49; z <= 85; z += 12) {
      pts.push([ROUNDABOUT_CENTER_X - 8.8, z]);
      pts.push([ROUNDABOUT_CENTER_X + 8.8, z]);
    }
    // Subtle outer roundabout curb lights (avoid north drop-off opening)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const bx = ROUNDABOUT_CENTER_X + Math.cos(a) * 16.3;
      const bz = ROUNDABOUT_CENTER_Z + Math.sin(a) * 16.3;
      if (bz < 22.5 || (bz > 42 && Math.abs(bx - ROUNDABOUT_CENTER_X) < 10.5)) continue;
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
 * Structured manicured hedges lining the rectangular urban lawn parterres & center median.
 */
function StructuredHedges() {
  const hedgeSegments: Array<{ x: number; z: number; w: number; d: number; h: number }> = [
    // Center boulevard median hedge strip
    { x: ROUNDABOUT_CENTER_X, z: 65.0, w: 1.55, d: 34.0, h: 0.42 },
    // Low hedges edging the left & right manicured lawn parterres along boulevard
    { x: -13.6, z: 67.0, w: 0.9, d: 34.0, h: 0.48 },
    { x: 12.4, z: 67.0, w: 0.9, d: 34.0, h: 0.48 },
    // Podium front corner framed planters
    { x: -19.8, z: 16.5, w: 1.0, d: 6.2, h: 0.56 },
    { x: 18.6, z: 16.5, w: 1.0, d: 6.2, h: 0.56 },
    // Low hedges facing the main urban avenue
    { x: -29.0, z: 84.5, w: 28.0, d: 1.0, h: 0.52 },
    { x: 27.8, z: 84.5, w: 28.0, d: 1.0, h: 0.52 },
  ];

  return (
    <group name="structured-hedges">
      {hedgeSegments.map((h, i) => (
        <mesh
          key={i}
          position={[h.x, h.h * 0.5 + 0.06, h.z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[h.w, h.h, h.d]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#315229' : '#3a5d30'} roughness={0.94} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Clean lane markings: circular roundabout dashed centerline, edge lines, divided boulevard stripes,
 * and pedestrian zebra crosswalks.
 */
function RoadMarkings() {
  const dashCount = 24;
  const dashIndices = useMemo(() => Array.from({ length: dashCount }, (_, i) => i), []);
  const roadMarkMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#eae4d8',
        roughness: 0.85,
        transparent: true,
        opacity: 0.72,
      }),
    []
  );

  useEffect(() => {
    return () => {
      roadMarkMat.dispose();
    };
  }, [roadMarkMat]);

  return (
    <group name="road-markings">
      {/* Roundabout inner & outer solid edge lines */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.056, ROUNDABOUT_CENTER_Z]} material={roadMarkMat}>
        <ringGeometry args={[FOUNTAIN_ISLAND_RADIUS + 0.35, FOUNTAIN_ISLAND_RADIUS + 0.5, 56]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.056, ROUNDABOUT_CENTER_Z]} material={roadMarkMat}>
        <ringGeometry args={[ROUNDABOUT_OUTER_RADIUS - 0.5, ROUNDABOUT_OUTER_RADIUS - 0.35, 64]} />
      </mesh>

      {/* Roundabout dashed center-lane divider ring at r = 10.5 m */}
      {dashIndices.map((i) => {
        const a = (i / dashCount) * Math.PI * 2;
        const r = 10.5;
        return (
          <mesh
            key={`rd-${i}`}
            rotation={[-Math.PI / 2, 0, -a]}
            position={[
              ROUNDABOUT_CENTER_X + Math.cos(a) * r,
              0.056,
              ROUNDABOUT_CENTER_Z + Math.sin(a) * r,
            ]}
            material={roadMarkMat}
          >
            <planeGeometry args={[0.16, 1.55]} />
          </mesh>
        );
      })}

      {/* Cross-street urban avenue dashed centerline */}
      {Array.from({ length: 22 }, (_, i) => -110 + i * 10.5).map((x) => (
        <mesh key={`av-${x}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.056, 96]} material={roadMarkMat}>
          <planeGeometry args={[4.5, 0.22]} />
        </mesh>
      ))}

      {/* Boulevard outer edge & median curb stripes (exact 6.35 m inbound +X & outbound -X lanes) */}
      {[-8.0, -1.75, 1.75, 8.0].map((ox) => (
        <mesh key={`bl-${ox}`} rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X + ox, 0.056, 68]} material={roadMarkMat}>
          <planeGeometry args={[0.16, 40]} />
        </mesh>
      ))}

      {/* Pedestrian zebra crosswalks centered cleanly across outbound & inbound lanes */}
      {[-6.8, -5.6, -4.4, -3.2, 3.2, 4.4, 5.6, 6.8].map((zx) => (
        <mesh key={`cw-${zx}`} rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X + zx, 0.057, 46.8]} material={roadMarkMat}>
          <planeGeometry args={[0.55, 2.5]} />
        </mesh>
      ))}

      {/* Subtle crosswalk across porte-cochère drop-off linking fountain sidewalk to lobby revolving door */}
      {[-1.7, -0.6, 0.5, 1.6].map((dx) => (
        <mesh key={`pcw-${dx}`} rotation={[-Math.PI / 2, 0, 0]} position={[dx, 0.057, 22.8]} material={roadMarkMat}>
          <planeGeometry args={[0.5, 2.2]} />
        </mesh>
      ))}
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
      {/* Grounded urban parkland/plaza base texture (replaces bare flat grey void!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[580, 72]} />
        <meshStandardMaterial
          map={grassTex}
          color="#a3ab9a"
          roughness={0.96}
        />
      </mesh>
      {/* Secondary east/west urban connector streets tying the neighborhood blocks into the city grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 30.5]} receiveShadow>
        <planeGeometry args={[420, 9.5]} />
        <meshStandardMaterial
          map={asphaltTex}
          bumpMap={asphaltBump}
          bumpScale={0.04}
          color="#555960"
          roughness={0.86}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, -48]} receiveShadow>
        <planeGeometry args={[420, 10]} />
        <meshStandardMaterial
          map={asphaltTex}
          bumpMap={asphaltBump}
          bumpScale={0.04}
          color="#555960"
          roughness={0.86}
        />
      </mesh>

      {/* Structured manicured lawn parterres bordered around the urban development site */}
      {[
        { x: -30, z: 65, w: 32, d: 38 },
        { x: 28.8, z: 65, w: 32, d: 38 },
        { x: -35, z: 10, w: 22, d: 52 },
        { x: 33.8, z: 10, w: 22, d: 52 },
        { x: -0.6, z: -26, w: 90, d: 28 },
        { x: -64, z: 16, w: 34, d: 136 },
        { x: 63, z: 16, w: 34, d: 136 },
      ].map((lawn, i) => (
        <mesh key={`lawn-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[lawn.x, 0.025, lawn.z]} receiveShadow>
          <planeGeometry args={[lawn.w, lawn.d]} />
          <meshStandardMaterial
            map={grassTex}
            bumpMap={grassBump}
            bumpScale={0.05}
            color="#d8dfd0"
            roughness={0.95}
          />
        </mesh>
      ))}

      {/* Subtle architectural urban reflecting pool on west flank (replaces giant random wild lakes!) */}
      <group position={[-40, 0.06, -24]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[18, 11]} />
          <meshPhysicalMaterial color="#1f6f82" roughness={0.06} metalness={0.25} clearcoat={0.95} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 0]}>
          <planeGeometry args={[19.4, 12.4]} />
          <meshStandardMaterial color="#d8d0c0" roughness={0.78} />
        </mesh>
      </group>

      {/* =================================================================
          PHYSICALLY CONNECTED URBAN VEHICLE ROAD & CIRCULATION SYSTEM
         ================================================================= */}
      <group name="arrival-road-system">
        {/* 1. Cross-street main city avenue (z = 88..104) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.036, 96]} receiveShadow>
          <planeGeometry args={[480, 16]} />
          <meshStandardMaterial
            map={asphaltTex}
            bumpMap={asphaltBump}
            bumpScale={0.04}
            color="#50545b"
            roughness={0.86}
          />
        </mesh>
        {/* Urban avenue stone sidewalks */}
        {[87.0, 105.0].map((sz) => (
          <mesh key={`avsw-${sz}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, sz]} receiveShadow>
            <planeGeometry args={[480, 2.2]} />
            <meshStandardMaterial map={travTex} bumpMap={travBump} bumpScale={0.03} color="#ddd5c7" roughness={0.78} />
          </mesh>
        ))}

        {/* 2. Divided two-way entrance & exit boulevard (z = 42..88) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.04, 65]} receiveShadow>
          <planeGeometry args={[16.2, 46.5]} />
          <meshStandardMaterial
            map={asphaltTex}
            bumpMap={asphaltBump}
            bumpScale={0.04}
            color="#50545b"
            roughness={0.86}
          />
        </mesh>
        {/* Flared throat apron seamlessly joining the boulevard straight into the roundabout */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.041, 43.2]} receiveShadow>
          <planeGeometry args={[22.4, 9.6]} />
          <meshStandardMaterial
            map={asphaltTex}
            bumpMap={asphaltBump}
            bumpScale={0.04}
            color="#50545b"
            roughness={0.86}
          />
        </mesh>

        {/* Raised stone landscaped center median separating Inbound (+X) and Outbound (-X) lanes */}
        <group position={[ROUNDABOUT_CENTER_X, 0, 65]}>
          <mesh position={[0, 0.07, 0]} receiveShadow castShadow>
            <boxGeometry args={[3.2, 0.14, 34.5]} />
            <meshStandardMaterial map={travTex} color="#ddd5c7" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.07, -17.25]} receiveShadow>
            <cylinderGeometry args={[1.6, 1.6, 0.14, 24]} />
            <meshStandardMaterial map={travTex} color="#ddd5c7" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.07, 17.25]} receiveShadow>
            <cylinderGeometry args={[1.6, 1.6, 0.14, 24]} />
            <meshStandardMaterial map={travTex} color="#ddd5c7" roughness={0.78} />
          </mesh>
        </group>

        {/* Flanking pedestrian stone sidewalks alongside the divided boulevard */}
        {[-9.8, 9.8].map((sx) => (
          <mesh key={`bsw-${sx}`} rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X + sx, 0.072, 66]} receiveShadow>
            <planeGeometry args={[3.4, 44]} />
            <meshStandardMaterial map={travTex} bumpMap={travBump} bumpScale={0.03} color="#e0d8ca" roughness={0.78} />
          </mesh>
        ))}

        {/* 3. Wide circular vehicle driveway around the smaller fountain (r = 15.6 m) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.042, ROUNDABOUT_CENTER_Z]} receiveShadow>
          <circleGeometry args={[ROUNDABOUT_OUTER_RADIUS, 64]} />
          <meshStandardMaterial
            map={asphaltTex}
            bumpMap={asphaltBump}
            bumpScale={0.04}
            color="#52565e"
            roughness={0.86}
          />
        </mesh>
        {/* Outer raised stone roundabout curb & pedestrian ring */}
        <mesh position={[ROUNDABOUT_CENTER_X, 0.085, ROUNDABOUT_CENTER_Z]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
          <torusGeometry args={[ROUNDABOUT_OUTER_RADIUS + 0.15, 0.22, 6, 64]} />
          <meshStandardMaterial color="#ddd4c5" roughness={0.76} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.068, ROUNDABOUT_CENTER_Z]}>
          <ringGeometry args={[ROUNDABOUT_OUTER_RADIUS, ROUNDABOUT_OUTER_RADIUS + 2.4, 64]} />
          <meshStandardMaterial map={travTex} bumpMap={travBump} bumpScale={0.03} color="#dfd7c9" roughness={0.78} />
        </mesh>

        {/* 4. Dedicated porte-cochère drop-off slip lane connecting north arc smoothly east & west */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.043, 17.5]} receiveShadow>
          <planeGeometry args={[32.8, 9.4]} />
          <meshStandardMaterial
            map={asphaltTex}
            bumpMap={asphaltBump}
            bumpScale={0.04}
            color="#52565e"
            roughness={0.86}
          />
        </mesh>

        {/* 5. Raised pale travertine entrance pedestrian plaza directly in front of the lobby */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROUNDABOUT_CENTER_X, 0.075, 6.2]} receiveShadow>
          <planeGeometry args={[52, 13.6]} />
          <meshStandardMaterial
            map={travTex}
            bumpMap={travBump}
            bumpScale={0.03}
            color="#e8e0d2"
            roughness={0.72}
          />
        </mesh>
        {/* Subtle stone curb dividing lobby plaza from porte-cochère drop-off lane */}
        <mesh position={[ROUNDABOUT_CENTER_X, 0.09, 12.9]} receiveShadow>
          <boxGeometry args={[38, 0.14, 0.34]} />
          <meshStandardMaterial color="#d4cab8" roughness={0.72} />
        </mesh>
        {/* Subtle brushed-bronze arrival axis strips leading directly to revolving lobby door */}
        {[-3.4, 2.2].map((ax) => (
          <mesh key={ax} rotation={[-Math.PI / 2, 0, 0]} position={[ax, 0.082, 11.4]}>
            <planeGeometry args={[0.16, 2.8]} />
            <meshStandardMaterial color="#8c6945" roughness={0.46} metalness={0.62} />
          </mesh>
        ))}

        {/* 6. Crisp painted road lanes, dashed rings & pedestrian zebra crosswalks */}
        <RoadMarkings />

        {/* 7. SMALLER, ELEGANT FOUNTAIN ISLAND (outer kerb r = 5.4 m — ~39% smaller than legacy!) */}
        <group position={[ROUNDABOUT_CENTER_X, 0, ROUNDABOUT_CENTER_Z]} name="fountain-island">
          {/* Outer raised stone island kerb */}
          <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[FOUNTAIN_ISLAND_RADIUS, FOUNTAIN_ISLAND_RADIUS + 0.18, 0.24, 48]} />
            <meshStandardMaterial map={travTex} color="#e5dccd" roughness={0.68} />
          </mesh>
          {/* Low manicured olive-sage hedge ring framing the fountain base (kept low for open sightlines!) */}
          <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
            <torusGeometry args={[4.85, 0.32, 8, 48]} />
            <meshStandardMaterial color="#34562a" roughness={0.94} />
          </mesh>
          {/* Travertine fountain basin wall (r = 4.35 m, diameter 8.7 m!) */}
          <mesh position={[0, 0.28, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[FOUNTAIN_BASIN_RADIUS, FOUNTAIN_BASIN_RADIUS + 0.16, 0.44, 48]} />
            <meshStandardMaterial color="#f0e8da" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.49, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[FOUNTAIN_BASIN_RADIUS - 0.16, 0.24, 12, 48]} />
            <meshStandardMaterial color="#eae1d1" roughness={0.42} />
          </mesh>
          {/* Mosaic tile floor & glossy reflective translucent water surface */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.455, 0]}>
            <circleGeometry args={[FOUNTAIN_BASIN_RADIUS - 0.36, 48]} />
            <meshStandardMaterial map={poolTileTex} color="#237e91" roughness={0.32} metalness={0.12} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.47, 0]}>
            <circleGeometry args={[FOUNTAIN_BASIN_RADIUS - 0.34, 48]} />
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
          {/* Central stone plinth */}
          <mesh position={[0, 0.72, 0]} castShadow>
            <cylinderGeometry args={[0.52, 0.85, 0.82, 24]} />
            <meshStandardMaterial color="#e3d9c8" roughness={0.48} />
          </mesh>
        </group>
      </group>

      <StructuredHedges />
      <StructuredLandscapeTrees />
      <BoulevardLights />
      {ASSET_MANIFEST.skylineBackdrop ? (
        <SkylineBackdropRing url={ASSET_MANIFEST.skylineBackdrop} />
      ) : (
        <UrbanCityDistricts />
      )}
    </group>
  );
}
