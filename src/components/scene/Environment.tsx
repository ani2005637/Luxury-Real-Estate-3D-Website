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
} from '../../utils/proceduralTextures';
import { ASSET_MANIFEST } from '../../config/assets';
import { GltfTreeGroup, SkylineBackdropRing } from './ModelSlots';
import { useAppStore } from '../../store/useAppStore';
import { createTimeOfDayState, sampleTimeOfDay } from '../../utils/timeOfDay';

function makeSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createPalmFrondGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.55, 1.1, 0.36, 2.55);
  shape.quadraticCurveTo(0.12, 3.6, 0, 4.15);
  shape.quadraticCurveTo(-0.12, 3.6, -0.36, 2.55);
  shape.quadraticCurveTo(-0.55, 1.1, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 12);
  geo.rotateX(Math.PI * 0.42);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const x = Math.abs(pos.getX(i));
    const t = Math.max(0, z / 4.15);
    pos.setY(i, pos.getY(i) - t * t * 1.75 - x * 0.22);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Natural organic olive/forest trees (irregular trunks + 7 smaller varied-tone foliage tufts per tree)
 * matching the realistic greenery in reference Images 2 & 4!
 */
function InstancedTrees() {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const canopyRef = useRef<THREE.InstancedMesh>(null);
  const palmTrunkRef = useRef<THREE.InstancedMesh>(null);
  const palmFrondRef = useRef<THREE.InstancedMesh>(null);

  const frondGeo = useMemo(() => createPalmFrondGeometry(), []);
  const leafTex = useMemo(() => getLeafSprayTexture(), []);

  const tuftsPerTree = 7;
  const broadleafData = useMemo(() => {
    const rand = makeSeededRandom(777);
    const items: Array<{ x: number; z: number; scale: number; tint: number; seed: number; lean: number }> = [];
    for (let i = 0; i < 185; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = 32 + rand() * 116;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (z > 8 && z < 76 && Math.abs(x) < 23) continue;
      if (Math.hypot(x + 48, z + 26) < 26) continue;
      if (Math.hypot(x - 52, z + 38) < 22) continue;
      items.push({
        x,
        z,
        scale: 0.72 + rand() * 1.15,
        tint: rand(),
        seed: rand() * 100,
        lean: (rand() - 0.5) * 0.14,
      });
    }
    // Add natural olive trees flanking the left arrival promenade (matching Image 2!)
    items.push({ x: -24.5, z: 25.5, scale: 1.15, tint: 0.4, seed: 11, lean: 0.08 });
    items.push({ x: -21.5, z: 16.5, scale: 1.0, tint: 0.7, seed: 22, lean: -0.06 });
    items.push({ x: -29.0, z: 33.0, scale: 1.25, tint: 0.2, seed: 33, lean: 0.05 });
    return items;
  }, []);

  const frondsPerPalm = 14;
  const palmData = useMemo(() => {
    const rand = makeSeededRandom(888);
    const items: Array<{ x: number; z: number; scale: number; rot: number; lean: number }> = [];
    const avenue: Array<[number, number]> = [
      [-18, 18],
      [-21, 39],
      [-21, 52],
      [17, 18],
      [21, 39],
      [20, 52],
      [-24, 12],
      [26, 4],
      [-19, 57],
      [19, 57],
    ];
    avenue.forEach(([x, z]) => {
      items.push({
        x,
        z,
        scale: 0.92 + rand() * 0.34,
        rot: rand() * Math.PI * 2,
        lean: 0.05 + rand() * 0.07,
      });
    });
    return items;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (trunkRef.current && canopyRef.current) {
      let ci = 0;
      // Vivid sunlit Mediterranean foliage greens (no dark dull muddy tones)
      const palette = ['#4A8432', '#5E9B3E', '#74AE48', '#3F722B', '#68A544', '#549037'];
      broadleafData.forEach((t, i) => {
        dummy.position.set(t.x, 1.95 * t.scale, t.z);
        dummy.rotation.set(t.lean, t.seed, -t.lean * 0.6);
        dummy.scale.set(t.scale, t.scale, t.scale);
        dummy.updateMatrix();
        trunkRef.current!.setMatrixAt(i, dummy.matrix);

        // 7 smaller asymmetric foliage tufts per tree for airy realistic canopy silhouette
        const offsets: Array<[number, number, number, number]> = [
          [0, 5.2, 0, 0.88],
          [1.35, 4.4, 0.85, 0.72],
          [-1.3, 4.6, -0.75, 0.76],
          [0.35, 4.3, -1.35, 0.68],
          [-0.85, 4.9, 1.15, 0.7],
          [1.6, 5.0, -0.45, 0.62],
          [-0.2, 5.65, 0.25, 0.58],
        ];
        offsets.forEach(([ox, oy, oz, sc], k) => {
          const rx = ox * Math.cos(t.seed) - oz * Math.sin(t.seed);
          const rz = ox * Math.sin(t.seed) + oz * Math.cos(t.seed);
          dummy.position.set(t.x + rx * t.scale, oy * t.scale, t.z + rz * t.scale);
          dummy.rotation.set(k * 0.4, t.seed + k, k * 0.2);
          dummy.scale.set(t.scale * sc * 1.18, t.scale * sc * 0.78, t.scale * sc * 1.02);
          dummy.updateMatrix();
          canopyRef.current!.setMatrixAt(ci, dummy.matrix);
          color.set(palette[(Math.floor(t.tint * 12) + k) % palette.length]);
          canopyRef.current!.setColorAt(ci, color);
          ci++;
        });
      });
      trunkRef.current.instanceMatrix.needsUpdate = true;
      canopyRef.current.instanceMatrix.needsUpdate = true;
      if (canopyRef.current.instanceColor) canopyRef.current.instanceColor.needsUpdate = true;
    }

    if (palmTrunkRef.current && palmFrondRef.current) {
      let fi = 0;
      const frondPalette = ['#4E8934', '#63A342', '#74B24E'];
      palmData.forEach((p, i) => {
        dummy.position.set(p.x, 3.8 * p.scale, p.z);
        dummy.rotation.set(p.lean, p.rot, p.lean * 0.6);
        dummy.scale.set(p.scale, p.scale, p.scale);
        dummy.updateMatrix();
        palmTrunkRef.current!.setMatrixAt(i, dummy.matrix);

        const topX = p.x + Math.sin(p.rot) * 0.25;
        const topY = 7.45 * p.scale;
        const topZ = p.z + Math.cos(p.rot) * 0.12;
        for (let k = 0; k < frondsPerPalm; k++) {
          const tier = k < 7 ? 0 : 1;
          const angle = p.rot + ((k % 7) / 7) * Math.PI * 2 + tier * 0.44;
          const droop = tier === 0 ? -0.34 : 0.08;
          dummy.position.set(topX, topY + tier * 0.22, topZ);
          dummy.rotation.set(droop, angle, 0);
          dummy.scale.set(p.scale * (tier === 0 ? 1.0 : 1.12), p.scale, p.scale * (tier === 0 ? 0.92 : 1.15));
          dummy.updateMatrix();
          palmFrondRef.current!.setMatrixAt(fi, dummy.matrix);
          color.set(frondPalette[(k + i) % frondPalette.length]);
          palmFrondRef.current!.setColorAt(fi, color);
          fi++;
        }
      });
      palmTrunkRef.current.instanceMatrix.needsUpdate = true;
      palmFrondRef.current.instanceMatrix.needsUpdate = true;
      if (palmFrondRef.current.instanceColor) palmFrondRef.current.instanceColor.needsUpdate = true;
    }
  }, [broadleafData, palmData]);

  const hasGltfBroadleaf = ASSET_MANIFEST.models.broadleafTrees.some(Boolean);
  const hasGltfOlive = ASSET_MANIFEST.models.oliveTrees.some(Boolean);
  const hasGltfPalm = ASSET_MANIFEST.models.palmTrees.some(Boolean);

  const gltfBroadleafPlacements = useMemo(
    () => broadleafData.map((t) => ({ x: t.x, z: t.z, scale: t.scale, rotY: t.seed })),
    [broadleafData]
  );
  const gltfPalmPlacements = useMemo(
    () => palmData.map((p) => ({ x: p.x, z: p.z, scale: p.scale, rotY: p.rot })),
    [palmData]
  );
  const gltfOlivePlacements = useMemo(
    () => [
      { x: -24.5, z: 25.5, scale: 1.0, rotY: 0.4 },
      { x: -21.5, z: 16.5, scale: 0.92, rotY: 1.8 },
      { x: -29.0, z: 33.0, scale: 1.12, rotY: 2.9 },
      { x: 24.5, z: 24.0, scale: 1.0, rotY: 0.9 },
      { x: 27.5, z: 18.0, scale: 0.95, rotY: 2.2 },
    ],
    []
  );

  return (
    <group name="landscape-trees">
      {hasGltfOlive && (
        <GltfTreeGroup
          urls={ASSET_MANIFEST.models.oliveTrees}
          placements={gltfOlivePlacements}
          targetHeight={5.8}
        />
      )}

      {hasGltfBroadleaf ? (
        <GltfTreeGroup
          urls={ASSET_MANIFEST.models.broadleafTrees}
          placements={gltfBroadleafPlacements}
          targetHeight={7.6}
        />
      ) : (
        <>
          <instancedMesh ref={trunkRef} args={[undefined, undefined, broadleafData.length]} castShadow receiveShadow>
            <cylinderGeometry args={[0.18, 0.36, 4.1, 8]} />
            <meshStandardMaterial color="#4e3b2a" roughness={0.96} />
          </instancedMesh>
          <instancedMesh
            ref={canopyRef}
            args={[undefined, undefined, broadleafData.length * tuftsPerTree]}
            castShadow
            receiveShadow
          >
            <planeGeometry args={[3.4, 3.2]} />
            <meshStandardMaterial
              map={leafTex}
              color="#ffffff"
              alphaTest={0.35}
              side={THREE.DoubleSide}
              roughness={0.86}
            />
          </instancedMesh>
        </>
      )}

      {hasGltfPalm ? (
        <GltfTreeGroup
          urls={ASSET_MANIFEST.models.palmTrees}
          placements={gltfPalmPlacements}
          targetHeight={9.6}
        />
      ) : (
        <>
          <instancedMesh ref={palmTrunkRef} args={[undefined, undefined, palmData.length]} castShadow>
            <cylinderGeometry args={[0.14, 0.29, 7.6, 9]} />
            <meshStandardMaterial color="#654d36" roughness={0.93} />
          </instancedMesh>
          <instancedMesh ref={palmFrondRef} args={[frondGeo, undefined, palmData.length * frondsPerPalm]} castShadow>
            <meshStandardMaterial color="#ffffff" roughness={0.82} side={THREE.DoubleSide} />
          </instancedMesh>
        </>
      )}
    </group>
  );
}

function DistantSkyline() {
  const baseRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);
  const spireRef = useRef<THREE.InstancedMesh>(null);
  const beaconRef = useRef<THREE.InstancedMesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const beaconMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const todRef = useRef(createTimeOfDayState());
  const { map, emissiveMap } = useMemo(() => getCityFacadeTextures(), []);

  const towers = useMemo(() => {
    const rand = makeSeededRandom(909);
    const items: Array<{
      x: number;
      z: number;
      w: number;
      d: number;
      h: number;
      shade: number;
      hasSpire: boolean;
      hasCrown: boolean;
    }> = [];
    const count = 210;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.03;
      const radius = 235 + rand() * 95;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const rearBoost = z < 0 ? 1.12 : 0.62;
      const h = (14 + rand() * 40) * rearBoost;
      items.push({
        x,
        z,
        w: 5.5 + rand() * 10.5,
        d: 5.5 + rand() * 10.5,
        h,
        shade: rand(),
        hasCrown: rand() > 0.28,
        hasSpire: h > 34 && rand() > 0.42,
      });
    }
    return items;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    if (!baseRef.current || !crownRef.current || !spireRef.current || !beaconRef.current) return;

    let ci = 0;
    let si = 0;
    towers.forEach((b, i) => {
      dummy.position.set(b.x, b.h * 0.5 - 0.5, b.z);
      dummy.rotation.set(0, b.shade * Math.PI * 0.5, 0);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      baseRef.current!.setMatrixAt(i, dummy.matrix);
      color.set(
        b.shade > 0.72
          ? '#c2d1e0'
          : b.shade > 0.44
            ? '#a9bfd4'
            : b.shade > 0.2
              ? '#8fa5bc'
              : '#7c93aa'
      );
      baseRef.current!.setColorAt(i, color);

      if (b.hasCrown) {
        dummy.position.set(b.x, b.h + 2.8, b.z);
        dummy.scale.set(b.w * 0.62, 6.2, b.d * 0.62);
        dummy.updateMatrix();
        crownRef.current!.setMatrixAt(ci++, dummy.matrix);
      }

      if (b.hasSpire) {
        const sy = b.hasCrown ? b.h + 9.5 : b.h + 5.5;
        dummy.position.set(b.x, sy, b.z);
        dummy.scale.set(0.38, 10.5, 0.38);
        dummy.updateMatrix();
        spireRef.current!.setMatrixAt(si, dummy.matrix);

        dummy.position.set(b.x, sy + 5.6, b.z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        beaconRef.current!.setMatrixAt(si, dummy.matrix);
        si++;
      }
    });

    crownRef.current.count = ci;
    spireRef.current.count = si;
    beaconRef.current.count = si;

    baseRef.current.instanceMatrix.needsUpdate = true;
    crownRef.current.instanceMatrix.needsUpdate = true;
    spireRef.current.instanceMatrix.needsUpdate = true;
    beaconRef.current.instanceMatrix.needsUpdate = true;
    if (baseRef.current.instanceColor) baseRef.current.instanceColor.needsUpdate = true;
  }, [towers]);

  useFrame(({ clock }) => {
    const tod = sampleTimeOfDay(useAppStore.getState().timeOfDay, todRef.current);
    const glow = THREE.MathUtils.smoothstep(tod.nightFactor, 0.15, 0.9);
    if (matRef.current) {
      matRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.03, 1.05, glow);
    }
    if (beaconMatRef.current) {
      const blink = Math.sin(clock.getElapsedTime() * 2.2) > 0.25 ? 2.0 : 0.35;
      beaconMatRef.current.emissiveIntensity = glow * blink;
    }
  });

  return (
    <group name="distant-skyline">
      <instancedMesh ref={baseRef} args={[undefined, undefined, towers.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          ref={matRef}
          map={map}
          emissiveMap={emissiveMap}
          emissive="#f2ca94"
          emissiveIntensity={0.04}
          roughness={0.48}
          metalness={0.42}
        />
      </instancedMesh>
      <instancedMesh ref={crownRef} args={[undefined, undefined, towers.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#a4aeb8" roughness={0.55} metalness={0.35} />
      </instancedMesh>
      <instancedMesh ref={spireRef} args={[undefined, undefined, towers.length]}>
        <cylinderGeometry args={[0.15, 0.6, 1, 6]} />
        <meshStandardMaterial color="#838e99" roughness={0.4} metalness={0.6} />
      </instancedMesh>
      <instancedMesh ref={beaconRef} args={[undefined, undefined, towers.length]}>
        <sphereGeometry args={[0.45, 6, 6]} />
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

function LandscapeLights() {
  const postRef = useRef<THREE.InstancedMesh>(null);
  const bulbRef = useRef<THREE.InstancedMesh>(null);
  const bulbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const todRef = useRef(createTimeOfDayState());

  const positions = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const bx = -0.6 + Math.cos(a) * 19.3;
      const bz = 29 + Math.sin(a) * 19.3;
      // Keep north driveway & lobby entrance glass wall completely clear of bollards
      if (bz < 19.5) continue;
      if (Math.abs(Math.sin(a) - 1) < 0.25 && Math.abs(Math.cos(a)) < 0.42) continue;
      pts.push([bx, bz]);
    }
    for (let z = 52; z <= 94; z += 10.5) {
      pts.push([-9.2, z]);
      pts.push([8.0, z]);
    }
    return pts;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (postRef.current && bulbRef.current) {
      positions.forEach(([x, z], i) => {
        dummy.position.set(x, 0.58, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        postRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, 1.2, z);
        dummy.updateMatrix();
        bulbRef.current!.setMatrixAt(i, dummy.matrix);
      });
      postRef.current.instanceMatrix.needsUpdate = true;
      bulbRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [positions]);

  useFrame(() => {
    if (!bulbMatRef.current) return;
    const tod = sampleTimeOfDay(useAppStore.getState().timeOfDay, todRef.current);
    const glow = THREE.MathUtils.smoothstep(tod.nightFactor, 0.15, 0.85);
    bulbMatRef.current.emissiveIntensity = glow * 2.5;
  });

  return (
    <group name="landscape-lights">
      <instancedMesh ref={postRef} args={[undefined, undefined, positions.length]}>
        <cylinderGeometry args={[0.09, 0.13, 1.16, 8]} />
        <meshStandardMaterial color="#2b2621" roughness={0.55} metalness={0.58} />
      </instancedMesh>
      <instancedMesh ref={bulbRef} args={[undefined, undefined, positions.length]}>
        <sphereGeometry args={[0.16, 8, 8]} />
        <meshStandardMaterial
          ref={bulbMatRef}
          color="#ffe6ba"
          emissive="#ffbd59"
          emissiveIntensity={0}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

function FlowerBeds() {
  const hedgeRef = useRef<THREE.InstancedMesh>(null);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const { shrubs, blooms } = useMemo(() => {
    const rand = makeSeededRandom(3456);
    const sh: Array<{ x: number; z: number; s: number }> = [];
    const out: Array<{ x: number; z: number; s: number; color: string }> = [];
    const colors = ['#FBF8F3', '#F28B72', '#9B6BD6', '#FF6F61', '#FFFFFF', '#B085E8'];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      if (Math.abs(Math.sin(a) - 1) < 0.25 && Math.abs(Math.cos(a)) < 0.45) continue;
      const r = 20.1 + rand() * 0.8;
      const bx = -0.6 + Math.cos(a) * r;
      const bz = 29 + Math.sin(a) * r;
      // Keep the entire porte-cochère driveway and lobby glass entrance clear of shrubs/flowers!
      if (bz < 19.5) continue;
      sh.push({ x: bx, z: bz, s: 0.72 + rand() * 0.38 });
      for (let k = 0; k < 3; k++) {
        out.push({
          x: bx + (rand() - 0.5) * 0.9,
          z: bz + (rand() - 0.5) * 0.9,
          s: 0.14 + rand() * 0.1,
          color: colors[(i + k) % colors.length],
        });
      }
    }
    for (let z = 49; z <= 82; z += 2.1) {
      sh.push({ x: -9.5, z, s: 0.68 + rand() * 0.28 });
      sh.push({ x: 8.3, z, s: 0.68 + rand() * 0.28 });
      out.push({ x: -9.5 + (rand() - 0.5) * 0.5, z, s: 0.15, color: colors[Math.floor(rand() * colors.length)] });
      out.push({ x: 8.3 + (rand() - 0.5) * 0.5, z, s: 0.15, color: colors[Math.floor(rand() * colors.length)] });
    }
    return { shrubs: sh, blooms: out };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    if (hedgeRef.current) {
      shrubs.forEach((b, i) => {
        dummy.position.set(b.x, b.s * 0.35, b.z);
        dummy.rotation.set(0, i * 0.7, 0);
        dummy.scale.set(b.s * 1.25, b.s * 0.68, b.s * 1.15);
        dummy.updateMatrix();
        hedgeRef.current!.setMatrixAt(i, dummy.matrix);
        col.set(i % 2 === 0 ? '#4B8232' : '#5E983C');
        hedgeRef.current!.setColorAt(i, col);
      });
      hedgeRef.current.instanceMatrix.needsUpdate = true;
      if (hedgeRef.current.instanceColor) hedgeRef.current.instanceColor.needsUpdate = true;
    }
    if (meshRef.current) {
      blooms.forEach((f, i) => {
        dummy.position.set(f.x, f.s * 2.4 + 0.28, f.z);
        dummy.scale.set(f.s * 1.35, f.s * 0.85, f.s * 1.35);
        dummy.updateMatrix();
        meshRef.current!.setMatrixAt(i, dummy.matrix);
        col.set(f.color);
        meshRef.current!.setColorAt(i, col);
      });
      meshRef.current.instanceMatrix.needsUpdate = true;
      if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [shrubs, blooms]);

  return (
    <group name="garden-beds">
      <instancedMesh ref={hedgeRef} args={[undefined, undefined, shrubs.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={meshRef} args={[undefined, undefined, blooms.length]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#ffffff" roughness={0.75} />
      </instancedMesh>
      {/* Curved stone garden walkway flanking the left olive promenade */}
      <mesh rotation={[-Math.PI / 2, 0, -0.35]} position={[-22, 0.045, 22]} receiveShadow>
        <planeGeometry args={[2.8, 22]} />
        <meshStandardMaterial color="#E6DEC9" roughness={0.78} />
      </mesh>
    </group>
  );
}

export function Environment() {
  const grassTex = useMemo(() => getGrassTexture(), []);
  const grassBump = useMemo(() => getGrassBumpTexture(), []);
  const asphaltTex = useMemo(() => getAsphaltTexture(), []);
  const asphaltBump = useMemo(() => getAsphaltBumpTexture(), []);
  const poolTileTex = useMemo(() => getPoolTileTexture(), []);

  return (
    <group name="site-environment">
      {/* Natural deep green parkland turf with PBR surface bump grain (no bright neon stripes) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[580, 72]} />
        <meshStandardMaterial
          map={grassTex}
          bumpMap={grassBump}
          bumpScale={0.08}
          color="#ffffff"
          roughness={0.96}
        />
      </mesh>

      {/* Subtle landscaped rolling terrain berms (neutral multiply color blends seamlessly into lawn!) */}
      {[
        [-88, -32, 34, 3.2, 28, '#f0f5e8'],
        [86, -24, 38, 3.4, 30, '#edf3e5'],
        [-64, 52, 26, 2.0, 22, '#f5f8ef'],
        [68, 46, 30, 2.2, 24, '#f2f6ea'],
        [8, -76, 48, 3.0, 28, '#e8efe0'],
      ].map(([x, z, rx, ry, rz, col], idx) => (
        <mesh
          key={`berm-${idx}`}
          position={[x as number, -(ry as number) * 0.62, z as number]}
          scale={[rx as number, ry as number, rz as number]}
          receiveShadow
        >
          <sphereGeometry args={[1, 28, 16]} />
          <meshStandardMaterial
            map={grassTex}
            bumpMap={grassBump}
            bumpScale={0.06}
            color={col as string}
            roughness={0.96}
          />
        </mesh>
      ))}

      {/* Recessed golf bunkers with subtle grass lip rings (not stark floating sand ovals) */}
      {[
        [-38, 22, 6.2, 3.9, 0.5],
        [-52, 6, 4.8, 3.2, -0.4],
        [44, 24, 5.6, 3.5, 0.3],
      ].map(([x, z, rx, rz, rot], i) => (
        <group key={i} position={[x, 0.04, z]} rotation={[0, rot, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[rx + 0.55, rz + 0.55, 1]}>
            <ringGeometry args={[0.84, 1.0, 28]} />
            <meshStandardMaterial color="#345622" roughness={0.96} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[rx, rz, 1]} receiveShadow>
            <circleGeometry args={[1, 24]} />
            <meshStandardMaterial color="#d2c3a1" roughness={0.98} />
          </mesh>
        </group>
      ))}

      {/* Turquoise reflective lake #2FA7B8 with natural stone edge & shoreline boulders */}
      <group position={[-48, 0.06, -26]}>
        <mesh rotation={[-Math.PI / 2, 0, -0.25]} scale={[27, 17, 1]} receiveShadow>
          <circleGeometry args={[1, 48]} />
          <meshPhysicalMaterial
            color="#248b9c"
            roughness={0.06}
            metalness={0.28}
            reflectivity={0.96}
            clearcoat={0.92}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, -0.25]} position={[0, -0.02, 0]} scale={[28.4, 18.2, 1]}>
          <ringGeometry args={[0.93, 1.0, 48]} />
          <meshStandardMaterial color="#b4aa90" roughness={0.94} />
        </mesh>
        {[
          [-22, 6, 1.2],
          [-20, 8.2, 0.85],
          [18, -11, 1.4],
          [21, -9.2, 0.9],
          [12, 14, 1.1],
        ].map(([bx, bz, bs], idx) => (
          <mesh key={idx} position={[bx, bs * 0.35, bz]} scale={[bs * 1.4, bs * 0.72, bs]} castShadow receiveShadow>
            <dodecahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#7d786d" roughness={0.92} />
          </mesh>
        ))}
      </group>

      <mesh rotation={[-Math.PI / 2, 0, 0.2]} position={[52, 0.05, -38]} scale={[22, 13, 1]}>
        <circleGeometry args={[1, 36]} />
        <meshPhysicalMaterial color="#248b9c" roughness={0.07} metalness={0.26} clearcoat={0.9} />
      </mesh>

      <group name="arrival-road">
        {/* True medium slate asphalt #4A4D52 with PBR aggregate bump grain */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.6, 0.04, 29]} receiveShadow>
          <circleGeometry args={[17.8, 56]} />
          <meshStandardMaterial
            map={asphaltTex}
            bumpMap={asphaltBump}
            bumpScale={0.04}
            color="#585c63"
            roughness={0.86}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.6, 0.052, 29]}>
          <ringGeometry args={[12.8, 13.0, 56]} />
          <meshStandardMaterial color="#e8e2d5" roughness={0.86} transparent opacity={0.62} />
        </mesh>
        {/* Raised stone kerb around the roundabout */}
        <mesh position={[-0.6, 0.09, 29]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
          <torusGeometry args={[18.1, 0.22, 6, 64]} />
          <meshStandardMaterial color="#dfd6c5" roughness={0.78} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.6, 0.06, 29]}>
          <ringGeometry args={[17.6, 18.7, 56]} />
          <meshStandardMaterial color="#E5DCCB" roughness={0.76} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.6, 0.038, 86]} receiveShadow>
          <planeGeometry args={[14, 80]} />
          <meshStandardMaterial
            map={asphaltTex}
            bumpMap={asphaltBump}
            bumpScale={0.04}
            color="#585c63"
            roughness={0.86}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 62]} receiveShadow>
          <planeGeometry args={[320, 10]} />
          <meshStandardMaterial
            map={asphaltTex}
            bumpMap={asphaltBump}
            bumpScale={0.04}
            color="#585c63"
            roughness={0.86}
          />
        </mesh>
        {[-7.9, 6.7].map((cx) => (
          <mesh key={cx} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.055, 87]}>
            <planeGeometry args={[0.7, 79]} />
            <meshStandardMaterial color="#E6DEC9" roughness={0.82} />
          </mesh>
        ))}

        {/* Turquoise mosaic fountain basin #2FA7B8 */}
        <group position={[-0.6, 0, 29]}>
          <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[8.4, 8.65, 0.5, 48]} />
            <meshStandardMaterial color="#F1E9DA" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.51, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[7.85, 0.42, 12, 56]} />
            <meshStandardMaterial color="#EAE1D1" roughness={0.44} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.502, 0]}>
            <circleGeometry args={[7.5, 48]} />
            <meshStandardMaterial
              map={poolTileTex}
              color="#237e91"
              roughness={0.3}
              metalness={0.12}
            />
          </mesh>
          {/* Glossy translucent reflective water surface above the mosaic basin */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.516, 0]}>
            <circleGeometry args={[7.5, 48]} />
            <meshPhysicalMaterial
              color="#1b5e72"
              transparent
              opacity={0.46}
              roughness={0.05}
              metalness={0.22}
              reflectivity={0.95}
              clearcoat={1.0}
              clearcoatRoughness={0.04}
            />
          </mesh>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.85, 1.38, 1.4, 28]} />
            <meshStandardMaterial color="#E2D8C7" roughness={0.48} />
          </mesh>
        </group>

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.6, 0.05, 14]} receiveShadow>
          <planeGeometry args={[35, 14]} />
          <meshStandardMaterial color="#E6DEC9" roughness={0.72} />
        </mesh>
        {/* Subtle brushed-bronze arrival axis strips guiding the eye directly to the revolving lobby door */}
        {[-3.4, 2.2].map((ax) => (
          <mesh key={ax} rotation={[-Math.PI / 2, 0, 0]} position={[ax, 0.056, 14.5]}>
            <planeGeometry args={[0.16, 8.2]} />
            <meshStandardMaterial color="#8c6945" roughness={0.46} metalness={0.62} />
          </mesh>
        ))}

        {/* White, coral & purple flower beds blooming around the arrival drive */}
        <FlowerBeds />
      </group>

      <InstancedTrees />
      <LandscapeLights />
      {ASSET_MANIFEST.skylineBackdrop ? (
        <SkylineBackdropRing url={ASSET_MANIFEST.skylineBackdrop} />
      ) : (
        <DistantSkyline />
      )}
    </group>
  );
}
