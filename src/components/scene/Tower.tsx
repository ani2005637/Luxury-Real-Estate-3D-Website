import { useEffect, useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getFlutedWalnutTexture,
  getTravertineTexture,
  getWoodTexture,
} from '../../utils/proceduralTextures';
import { getUnitById, type ResidenceUnit } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';
import { createTimeOfDayState, sampleTimeOfDay } from '../../utils/timeOfDay';
import { FloorCutaway } from './FloorCutaway';

export const FLOOR_HEIGHT = 2.95;
export const PODIUM_HEIGHT = 6.4;

export const NORTH_TOWER = {
  id: 'north' as const,
  position: [-8.2, 0, -2.6] as [number, number, number],
  width: 6.2,
  radius: 5.8,
  floors: 18,
  rotation: 0.14,
};

export const SOUTH_TOWER = {
  id: 'south' as const,
  position: [6.8, 0, 1.8] as [number, number, number],
  width: 6.6,
  radius: 6.2,
  floors: 20,
  rotation: -0.08,
};

function createStadiumShape(halfStraight: number, radius: number, expand = 0): THREE.Shape {
  const r = radius + expand;
  const h = halfStraight;
  const shape = new THREE.Shape();
  shape.moveTo(-h, -r);
  shape.lineTo(h, -r);
  shape.absarc(h, 0, r, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(-h, r);
  shape.absarc(-h, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);
  return shape;
}

function createStadiumRingShape(
  halfStraight: number,
  radius: number,
  innerExpand: number,
  outerExpand: number
): THREE.Shape {
  const outer = createStadiumShape(halfStraight, radius, outerExpand);
  const rIn = radius + innerExpand;
  const h = halfStraight;
  const hole = new THREE.Path();
  hole.moveTo(-h, -rIn);
  hole.lineTo(h, -rIn);
  hole.absarc(h, 0, rIn, -Math.PI / 2, Math.PI / 2, false);
  hole.lineTo(-h, rIn);
  hole.absarc(-h, 0, rIn, Math.PI / 2, (Math.PI * 3) / 2, false);
  outer.holes.push(hole);
  return outer;
}

function createRoundedRectShape(w: number, d: number, r: number): THREE.Shape {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return shape;
}

interface VolumeGeometries {
  slab: THREE.ExtrudeGeometry;
  soffit: THREE.ExtrudeGeometry;
  ledRim: THREE.ExtrudeGeometry;
  coreGlass: THREE.ExtrudeGeometry;
  railing: THREE.ExtrudeGeometry;
  handrail: THREE.ExtrudeGeometry;
  hoverRing: THREE.ExtrudeGeometry;
  roofPergolaRing: THREE.ExtrudeGeometry;
  finOffsets: Array<{ x: number; z: number; angle: number }>;
  glowOffsets: Array<{ x: number; z: number; angle: number; width: number }>;
}

function buildVolumeGeometries(halfStraight: number, radius: number): VolumeGeometries {
  const rotateX = (geo: THREE.ExtrudeGeometry) => {
    geo.rotateX(Math.PI / 2);
    return geo;
  };

  const slab = rotateX(
    new THREE.ExtrudeGeometry(createStadiumShape(halfStraight, radius, 1.35), {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.05,
      bevelSegments: 2,
      curveSegments: 32,
    })
  );

  const soffit = rotateX(
    new THREE.ExtrudeGeometry(createStadiumRingShape(halfStraight, radius, -0.1, 1.24), {
      depth: 0.09,
      bevelEnabled: false,
      curveSegments: 28,
    })
  );

  // Crisp warm glowing linear LED edge ring tucked just beneath each balcony slab (matching Image 1!)
  const ledRim = rotateX(
    new THREE.ExtrudeGeometry(createStadiumRingShape(halfStraight, radius, 1.12, 1.28), {
      depth: 0.075,
      bevelEnabled: false,
      curveSegments: 28,
    })
  );

  const coreGlass = rotateX(
    new THREE.ExtrudeGeometry(createStadiumShape(halfStraight, radius, -0.18), {
      depth: FLOOR_HEIGHT - 0.32,
      bevelEnabled: false,
      curveSegments: 30,
    })
  );

  const railing = rotateX(
    new THREE.ExtrudeGeometry(createStadiumRingShape(halfStraight, radius, 1.24, 1.32), {
      depth: 1.05,
      bevelEnabled: false,
      curveSegments: 28,
    })
  );

  const handrail = rotateX(
    new THREE.ExtrudeGeometry(createStadiumRingShape(halfStraight, radius, 1.22, 1.34), {
      depth: 0.08,
      bevelEnabled: false,
      curveSegments: 28,
    })
  );

  const hoverRing = rotateX(
    new THREE.ExtrudeGeometry(createStadiumRingShape(halfStraight, radius, 1.25, 1.72), {
      depth: 0.55,
      bevelEnabled: false,
      curveSegments: 28,
    })
  );

  const roofPergolaRing = rotateX(
    new THREE.ExtrudeGeometry(createStadiumRingShape(halfStraight, radius, 0.2, 1.15), {
      depth: 0.32,
      bevelEnabled: false,
      curveSegments: 28,
    })
  );

  // Finer vertical bronze mullions placed outside the glass/glow layer for realistic apartment bays
  const contour = createStadiumShape(halfStraight, radius, 0.06);
  const finPts = contour.getSpacedPoints(28);
  const finOffsets = finPts.slice(0, -1).map((pt, i) => {
    const next = finPts[i + 1];
    const angle = Math.atan2(next.y - pt.y, next.x - pt.x);
    return { x: pt.x, z: pt.y, angle: -angle };
  });

  // Narrower, more natural apartment window glow bays tucked behind vertical mullions
  const innerContour = createStadiumShape(halfStraight, radius, -0.09);
  const glowPts = innerContour.getSpacedPoints(22);
  const glowOffsets = glowPts.slice(0, -1).map((pt, i) => {
    const next = glowPts[i + 1];
    const dx = next.x - pt.x;
    const dy = next.y - pt.y;
    const mx = (pt.x + next.x) * 0.5;
    const mz = (pt.y + next.y) * 0.5;
    return {
      x: mx,
      z: mz,
      angle: -Math.atan2(dy, dx),
      width: Math.hypot(dx, dy) * 0.88,
    };
  });

  return {
    slab,
    soffit,
    ledRim,
    coreGlass,
    railing,
    handrail,
    hoverRing,
    roofPergolaRing,
    finOffsets,
    glowOffsets,
  };
}

interface TowerVolumeProps {
  spec: typeof NORTH_TOWER | typeof SOUTH_TOWER;
  cutawayActive: boolean;
  selectedUnit: ResidenceUnit;
  hoveredUnit: ResidenceUnit | null;
  materials: {
    slab: THREE.MeshStandardMaterial;
    soffit: THREE.MeshStandardMaterial;
    balconyLed: THREE.MeshStandardMaterial;
    glass: THREE.MeshPhysicalMaterial;
    railing: THREE.MeshPhysicalMaterial;
    bronze: THREE.MeshStandardMaterial;
    darkCore: THREE.MeshStandardMaterial;
    windowGlow: THREE.MeshStandardMaterial;
    hoverGold: THREE.MeshStandardMaterial;
  };
}

function TowerVolume({
  spec,
  cutawayActive,
  selectedUnit,
  hoveredUnit,
  materials,
}: TowerVolumeProps) {
  const glowRef = useRef<THREE.InstancedMesh>(null);
  const upperGroupRef = useRef<THREE.Group>(null);
  const liftProgressRef = useRef(0);

  const geo = useMemo(() => buildVolumeGeometries(spec.width, spec.radius), [spec.width, spec.radius]);

  const isSelectedVolume = cutawayActive && selectedUnit.tower === spec.id;
  const cutLevel = cutawayActive
    ? isSelectedVolume
      ? selectedUnit.level
      : Math.max(1, Math.min(spec.floors, selectedUnit.level - 2))
    : spec.floors;

  const lowerFloors = useMemo(
    () => Array.from({ length: Math.min(spec.floors, cutLevel) }, (_, i) => i + 1),
    [spec.floors, cutLevel]
  );

  const upperFloors = useMemo(
    () =>
      cutLevel < spec.floors
        ? Array.from({ length: spec.floors - cutLevel }, (_, i) => cutLevel + 1 + i)
        : [],
    [spec.floors, cutLevel]
  );

  // Subtle realistic apartment glow bays behind vertical mullions (matching Image 1!)
  const glowInstances = useMemo(() => {
    let seed = spec.id === 'north' ? 1337 : 2669;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const list: Array<{ x: number; y: number; z: number; angle: number; width: number; tint: number }> = [];
    const maxGlowFloor = cutawayActive ? Math.max(1, cutLevel - 1) : spec.floors;
    for (let f = 1; f <= maxGlowFloor; f++) {
      const y = PODIUM_HEIGHT + (f - 1) * FLOOR_HEIGHT + FLOOR_HEIGHT * 0.48;
      const floorWarmth = 0.52 + rand() * 0.25;
      geo.glowOffsets.forEach((g) => {
        if (rand() < floorWarmth) {
          list.push({
            x: g.x,
            y,
            z: g.z,
            angle: g.angle,
            width: g.width * (0.65 + rand() * 0.32),
            tint: rand(),
          });
        }
      });
    }
    return list;
  }, [geo.glowOffsets, spec.floors, spec.id, cutawayActive, cutLevel]);

  useEffect(() => {
    if (!glowRef.current) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    glowRef.current.count = glowInstances.length;
    glowInstances.forEach((g, i) => {
      dummy.position.set(g.x, g.y, g.z);
      dummy.rotation.set(0, g.angle, 0);
      dummy.scale.set(g.width, FLOOR_HEIGHT - 0.68, 0.08);
      dummy.updateMatrix();
      glowRef.current!.setMatrixAt(i, dummy.matrix);
      // Warm honey-amber gradient matching luxury residential dusk interiors
      color.set(g.tint > 0.72 ? '#ffe5b8' : g.tint > 0.3 ? '#d8a45c' : '#8d663c');
      glowRef.current!.setColorAt(i, color);
    });
    glowRef.current.instanceMatrix.needsUpdate = true;
    if (glowRef.current.instanceColor) glowRef.current.instanceColor.needsUpdate = true;
  }, [glowInstances]);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    const target = cutawayActive ? 1 : 0;
    liftProgressRef.current = THREE.MathUtils.lerp(liftProgressRef.current, target, dt * 3.8);
    if (upperGroupRef.current) {
      const p = liftProgressRef.current;
      upperGroupRef.current.position.y = p * 36;
      upperGroupRef.current.visible = p < 0.88;
    }
  });

  const renderFloor = (floorNum: number, isExposedCutawayTop = false) => {
    const y = PODIUM_HEIGHT + (floorNum - 1) * FLOOR_HEIGHT;
    const isPenthouse = floorNum >= spec.floors - 1;
    return (
      <group key={floorNum} position={[0, y, 0]} name={`${spec.id}-floor-${floorNum}`}>
        <mesh geometry={geo.slab} material={materials.slab} position={[0, 0.34, 0]} castShadow receiveShadow />
        <mesh geometry={geo.soffit} material={materials.soffit} position={[0, 0.02, 0]} />
        {/* Warm linear LED balcony rim strip glowing at dusk/night */}
        <mesh geometry={geo.ledRim} material={materials.balconyLed} position={[0, 0.03, 0]} />

        {!isExposedCutawayTop && (
          <>
            <mesh geometry={geo.coreGlass} material={materials.glass} position={[0, FLOOR_HEIGHT - 0.02, 0]} castShadow receiveShadow />
            <mesh scale={[0.92, 0.94, 0.88]} position={[0, FLOOR_HEIGHT * 0.5, 0]} material={materials.darkCore}>
              <boxGeometry args={[spec.width * 1.9, FLOOR_HEIGHT - 0.5, spec.radius * 1.65]} />
            </mesh>
            {geo.finOffsets.map((fin, idx) =>
              idx % 2 === 0 || isPenthouse ? (
                <mesh
                  key={idx}
                  position={[fin.x, FLOOR_HEIGHT * 0.52, fin.z]}
                  rotation={[0, fin.angle, 0]}
                  material={idx % 4 === 0 ? materials.soffit : materials.bronze}
                  castShadow
                >
                  <boxGeometry args={[idx % 4 === 0 ? 0.38 : 0.14, FLOOR_HEIGHT - 0.24, 0.32]} />
                </mesh>
              ) : null
            )}
          </>
        )}

        <mesh geometry={geo.railing} material={materials.railing} position={[0, 1.38, 0]} />
        <mesh geometry={geo.handrail} material={materials.bronze} position={[0, 1.44, 0]} />
      </group>
    );
  };

  const maxGlowCapacity = useMemo(
    () => spec.floors * geo.glowOffsets.length,
    [spec.floors, geo.glowOffsets.length]
  );

  const isHoveredHere = !cutawayActive && hoveredUnit && hoveredUnit.tower === spec.id;

  return (
    <group position={spec.position} rotation={[0, spec.rotation, 0]}>
      <instancedMesh
        ref={glowRef}
        args={[undefined, undefined, maxGlowCapacity]}
        material={materials.windowGlow}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>

      {lowerFloors.map((floorNum) =>
        renderFloor(floorNum, isSelectedVolume && floorNum === selectedUnit.level)
      )}

      {isSelectedVolume && (
        <group position={[0, PODIUM_HEIGHT + (selectedUnit.level - 1) * FLOOR_HEIGHT + 0.34, 0]}>
          <FloorCutaway unit={selectedUnit} halfStraight={spec.width} radius={spec.radius} />
        </group>
      )}

      {isHoveredHere && hoveredUnit && (
        <group position={[0, PODIUM_HEIGHT + (hoveredUnit.level - 1) * FLOOR_HEIGHT, 0]}>
          <mesh geometry={geo.hoverRing} material={materials.hoverGold} position={[0, 0.56, 0]} />
          <Html
            position={[spec.width + spec.radius + 3.8, 1.4, 0]}
            center
            distanceFactor={110}
            style={{ pointerEvents: 'none' }}
          >
            <div className="glass-panel whitespace-nowrap rounded-xl border border-[#C19A45]/50 px-3 py-1.5 text-left shadow-xl">
              <div className="flex items-baseline gap-2">
                <span className="font-sans text-[13px] font-semibold text-[#C19A45]">
                  {hoveredUnit.unit}
                </span>
                <span className="font-serif text-[16px] text-[#F2EDE3]">
                  {hoveredUnit.name}
                </span>
              </div>
              <p className="text-[10px] tracking-[0.08em] text-[#F2EDE3]/70">
                {hoveredUnit.interiorArea} m² · {hoveredUnit.bedrooms}
              </p>
            </div>
          </Html>
        </group>
      )}

      <group ref={upperGroupRef}>
        {upperFloors.map((floorNum) => renderFloor(floorNum, false))}

        {!cutawayActive && (
          <group position={[0, PODIUM_HEIGHT + spec.floors * FLOOR_HEIGHT, 0]}>
            <mesh geometry={geo.slab} material={materials.slab} position={[0, 0.36, 0]} castShadow receiveShadow />
            <mesh geometry={geo.ledRim} material={materials.balconyLed} position={[0, 0.04, 0]} />
            <mesh geometry={geo.railing} material={materials.railing} position={[0, 1.4, 0]} />
            <mesh geometry={geo.handrail} material={materials.bronze} position={[0, 1.46, 0]} />
            <mesh geometry={geo.roofPergolaRing} material={materials.bronze} position={[0, 3.2, 0]} castShadow />
            {[-spec.width * 0.85, -spec.width * 0.25, spec.width * 0.35, spec.width * 0.9].map((px, idx) => (
              <group key={idx}>
                <mesh position={[px, 1.75, spec.radius * 0.95]} material={materials.bronze} castShadow>
                  <boxGeometry args={[0.28, 3.1, 0.28]} />
                </mesh>
                <mesh position={[px, 1.75, -spec.radius * 0.95]} material={materials.bronze} castShadow>
                  <boxGeometry args={[0.28, 3.1, 0.28]} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 1.6, 0]} material={materials.darkCore} castShadow receiveShadow>
              <boxGeometry args={[spec.width * 1.1, 2.8, spec.radius * 0.82]} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

/**
 * Rounded cantilevered brushed-bronze porte-cochère canopy with dark walnut soffit,
 * recessed starry downlights, and revolving glass door drum (matching Images 2 & 3!).
 */
function PorteCochereEntrance({
  materials,
}: {
  materials: {
    copperBronze: THREE.MeshStandardMaterial;
    soffit: THREE.MeshStandardMaterial;
    bronze: THREE.MeshStandardMaterial;
    canopyLight: THREE.MeshStandardMaterial;
    glassLight: THREE.MeshPhysicalMaterial;
    flutedWood: THREE.MeshStandardMaterial;
    podiumStone: THREE.MeshStandardMaterial;
  };
}) {
  const canopyGeo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(createRoundedRectShape(22.5, 9.6, 3.2), {
      depth: 0.68,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.1,
      bevelSegments: 3,
      curveSegments: 24,
    });
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  // Starry recessed ceiling downlights matching Image 3
  const downlights = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let x = -8.5; x <= 8.5; x += 3.4) {
      for (let z = -3.0; z <= 3.0; z += 2.0) {
        pts.push([x, z]);
      }
    }
    return pts;
  }, []);

  return (
    <group>
      {/* Rounded cantilevered brushed-bronze canopy */}
      <group position={[-0.6, 5.45, 14.2]}>
        <mesh geometry={canopyGeo} material={materials.copperBronze} castShadow receiveShadow />
        {/* Recessed dark walnut soffit plate beneath canopy */}
        <mesh position={[0, -0.71, 0]} material={materials.soffit}>
          <boxGeometry args={[19.8, 0.08, 7.6]} />
        </mesh>
        {/* Warm recessed ceiling downlights */}
        {downlights.map(([lx, lz], i) => (
          <mesh key={i} position={[lx, -0.76, lz]} material={materials.canopyLight}>
            <cylinderGeometry args={[0.14, 0.14, 0.04, 12]} />
          </mesh>
        ))}
        {/* Sleek sculptural bronze support columns */}
        {[-8.4, 8.4].map((cx) => (
          <mesh key={cx} position={[cx, -3.05, 3.1]} material={materials.copperBronze} castShadow>
            <cylinderGeometry args={[0.3, 0.34, 5.45, 20]} />
          </mesh>
        ))}
      </group>

      {/* Clear curved cylindrical glass revolving door drum (matching Image 3!) */}
      <group position={[-0.6, 0, 10.6]}>
        <mesh position={[0, 1.55, 0]}>
          <cylinderGeometry args={[1.65, 1.65, 3.05, 32, 1, true]} />
          <meshPhysicalMaterial
            color="#ffe5b8"
            transparent
            opacity={0.18}
            roughness={0.08}
            metalness={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 3.1, 0]} material={materials.copperBronze}>
          <cylinderGeometry args={[1.76, 1.76, 0.16, 32]} />
        </mesh>
        <mesh position={[0, 0.08, 0]} material={materials.bronze}>
          <cylinderGeometry args={[1.76, 1.76, 0.16, 32]} />
        </mesh>
        {/* Slim revolving center shaft & bronze framed glass wings */}
        <mesh position={[0, 1.55, 0]} material={materials.copperBronze}>
          <cylinderGeometry args={[0.1, 0.1, 3.05, 12]} />
        </mesh>
        {[0, Math.PI / 2].map((rot, idx) => (
          <mesh key={idx} position={[0, 1.55, 0]} rotation={[0, rot, 0]}>
            <boxGeometry args={[3.1, 2.9, 0.04]} />
            <meshPhysicalMaterial color="#ffdfaa" transparent opacity={0.28} roughness={0.12} />
          </mesh>
        ))}
        {/* Vertical slim door frame mullions around the glass drum */}
        {[0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].map((a, idx) => (
          <mesh key={idx} position={[Math.cos(a) * 1.66, 1.55, Math.sin(a) * 1.66]} material={materials.bronze}>
            <boxGeometry args={[0.07, 3.05, 0.07]} />
          </mesh>
        ))}
      </group>

      {/* Curved fluted bronze/wood rotunda wing wrapping right podium flank (Image 2!) */}
      <group position={[18.5, 0, 6.2]}>
        <mesh position={[0, PODIUM_HEIGHT * 0.48, 0]} material={materials.flutedWood} castShadow receiveShadow>
          <cylinderGeometry args={[7.8, 7.8, PODIUM_HEIGHT * 0.96, 36]} />
        </mesh>
        <mesh position={[0, PODIUM_HEIGHT * 0.96 + 0.15, 0]} material={materials.copperBronze}>
          <cylinderGeometry args={[8.1, 8.1, 0.3, 36]} />
        </mesh>
        <mesh position={[0, PODIUM_HEIGHT * 0.96 + 1.05, 0]} material={materials.glassLight}>
          <cylinderGeometry args={[7.85, 7.85, 1.5, 36]} />
        </mesh>
      </group>

      {/* Signature square white stone planter with sculptural branching olive tree (Image 2!) */}
      <group position={[-12.5, 0, 20.5]}>
        <mesh position={[0, 0.48, 0]} material={materials.podiumStone} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.96, 2.5]} />
        </mesh>
        <mesh position={[0, 1.55, 0]} rotation={[0.08, 0, -0.06]} castShadow>
          <cylinderGeometry args={[0.14, 0.24, 1.8, 8]} />
          <meshStandardMaterial color="#584634" roughness={0.94} />
        </mesh>
        {[
          [0, 2.65, 0, 0.95, '#465830'],
          [0.65, 2.45, 0.3, 0.65, '#596b3b'],
          [-0.6, 2.4, -0.25, 0.72, '#3c4d28'],
        ].map(([x, y, z, r, c], idx) => (
          <mesh key={idx} position={[x as number, y as number, z as number]} castShadow>
            <icosahedronGeometry args={[r as number, 2]} />
            <meshStandardMaterial color={c as string} roughness={0.88} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function Tower() {
  const materials = useMemo(() => {
    const woodTex = getWoodTexture();
    const flutedTex = getFlutedWalnutTexture();
    const travTex = getTravertineTexture();

    return {
      slab: new THREE.MeshStandardMaterial({
        map: travTex,
        color: '#f2ece2',
        roughness: 0.44,
        metalness: 0.04,
      }),
      soffit: new THREE.MeshStandardMaterial({
        map: woodTex,
        color: '#6b472b',
        roughness: 0.66,
      }),
      flutedWood: new THREE.MeshStandardMaterial({
        map: flutedTex,
        color: '#9c683d',
        roughness: 0.52,
        metalness: 0.22,
      }),
      copperBronze: new THREE.MeshStandardMaterial({
        color: '#9a6e42',
        roughness: 0.36,
        metalness: 0.62,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#3f5666',
        roughness: 0.14,
        metalness: 0.44,
        reflectivity: 0.92,
        envMapIntensity: 1.35,
        clearcoat: 0.65,
      }),
      glassLight: new THREE.MeshPhysicalMaterial({
        color: '#c7dce6',
        transparent: true,
        opacity: 0.34,
        roughness: 0.08,
        metalness: 0.15,
      }),
      railing: new THREE.MeshPhysicalMaterial({
        color: '#9db4c0',
        transparent: true,
        opacity: 0.38,
        roughness: 0.12,
      }),
      bronze: new THREE.MeshStandardMaterial({
        color: '#383027',
        roughness: 0.45,
        metalness: 0.72,
      }),
      darkCore: new THREE.MeshStandardMaterial({
        color: '#26221e',
        roughness: 0.76,
      }),
      podiumStone: new THREE.MeshStandardMaterial({
        map: travTex,
        color: '#dfd6c7',
        roughness: 0.6,
      }),
      lobbyGlow: new THREE.MeshStandardMaterial({
        color: '#ffe0a8',
        emissive: '#f5a84b',
        emissiveIntensity: 0.42,
        roughness: 0.3,
        toneMapped: false,
      }),
      windowGlow: new THREE.MeshStandardMaterial({
        color: '#ffdfaa',
        emissive: '#f0b25d',
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
        roughness: 0.25,
        toneMapped: false,
      }),
      balconyLed: new THREE.MeshStandardMaterial({
        color: '#ffe7bd',
        emissive: '#ffcf86',
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
      canopyLight: new THREE.MeshStandardMaterial({
        color: '#fff4de',
        emissive: '#ffdfaa',
        emissiveIntensity: 1.5,
        toneMapped: false,
      }),
      hoverGold: new THREE.MeshStandardMaterial({
        color: '#e5be63',
        emissive: '#c19a45',
        emissiveIntensity: 1.45,
        transparent: true,
        opacity: 0.85,
        toneMapped: false,
      }),
    };
  }, []);

  const viewMode = useAppStore((s) => s.viewMode);
  const bookingOpen = useAppStore((s) => s.bookingOpen);
  const selectedFloorId = useAppStore((s) => s.selectedFloorId);
  const hoveredFloorId = useAppStore((s) => s.hoveredFloorId);
  const cutawayActive = viewMode === 'cutaway';
  const selectedUnit = getUnitById(selectedFloorId);
  const hoveredUnit = !bookingOpen && hoveredFloorId ? getUnitById(hoveredFloorId) : null;

  const todRef = useRef(createTimeOfDayState());

  useFrame(() => {
    const tod = sampleTimeOfDay(useAppStore.getState().timeOfDay, todRef.current);
    const glowFactor = THREE.MathUtils.smoothstep(tod.nightFactor, 0.12, 0.88);
    materials.windowGlow.emissiveIntensity = glowFactor * 1.45;
    materials.windowGlow.opacity = glowFactor * 0.78;
    materials.windowGlow.visible = glowFactor > 0.01;

    // Warm crisp balcony edge rim LEDs glowing softly across both towers at dusk/night!
    materials.balconyLed.emissiveIntensity = glowFactor * 1.65;
    materials.balconyLed.opacity = glowFactor * 0.92;
    materials.balconyLed.visible = glowFactor > 0.02;

    materials.lobbyGlow.emissiveIntensity = THREE.MathUtils.lerp(0.32, 1.55, glowFactor);
    materials.canopyLight.emissiveIntensity = THREE.MathUtils.lerp(0.75, 2.25, glowFactor);
  });

  const bridgeMaxFloors = cutawayActive ? Math.max(0, Math.min(17, selectedUnit.level - 2)) : 17;
  const bridgeFloors = useMemo(
    () => Array.from({ length: Math.max(0, bridgeMaxFloors) }, (_, i) => i + 1),
    [bridgeMaxFloors]
  );

  return (
    <group name="luxury-twin-tower">
      <group name="tower-podium">
        <mesh position={[-0.6, PODIUM_HEIGHT * 0.5, 0.2]} material={materials.podiumStone} castShadow receiveShadow>
          <boxGeometry args={[36, PODIUM_HEIGHT, 20]} />
        </mesh>
        <mesh position={[-0.6, PODIUM_HEIGHT - 0.85, 0.2]} material={materials.flutedWood} castShadow receiveShadow>
          <boxGeometry args={[36.8, 1.55, 20.8]} />
        </mesh>
        <mesh position={[-0.6, PODIUM_HEIGHT + 0.12, 0.2]} material={materials.slab} castShadow receiveShadow>
          <boxGeometry args={[37.8, 0.46, 21.8]} />
        </mesh>

        {/* Double-height glowing bronze-mullioned lobby glass */}
        <mesh position={[-0.6, 2.55, 10.18]} material={materials.lobbyGlow}>
          <boxGeometry args={[24, 5.0, 0.16]} />
        </mesh>
        {/* Interior silhouette reception desk & sculptural rings */}
        <mesh position={[-6.5, 1.0, 9.85]} material={materials.flutedWood}>
          <boxGeometry args={[5.2, 1.2, 0.35]} />
        </mesh>
        {[-12, -9, -6, -3, 0, 3, 6, 9, 12].map((x) => (
          <mesh key={x} position={[x - 0.6, 2.6, 10.34]} material={materials.bronze} castShadow>
            <boxGeometry args={[0.18, 5.15, 0.22]} />
          </mesh>
        ))}

        {/* Fluted walnut podium flanks */}
        {[-15.5, 14.3].map((wx) => (
          <mesh key={wx} position={[wx, 2.8, 10.22]} material={materials.flutedWood}>
            <boxGeometry args={[4.8, 5.0, 0.18]} />
          </mesh>
        ))}

        <PorteCochereEntrance materials={materials} />
      </group>

      {bridgeMaxFloors > 0 && (
        <group position={[-0.7, PODIUM_HEIGHT, -0.4]}>
          <mesh position={[0, (bridgeMaxFloors * FLOOR_HEIGHT) / 2, 0]} material={materials.glass} castShadow>
            <boxGeometry args={[7.4, bridgeMaxFloors * FLOOR_HEIGHT, 6.2]} />
          </mesh>
          {bridgeFloors.map((f) => (
            <mesh key={f} position={[0, f * FLOOR_HEIGHT - 0.12, 0]} material={materials.bronze}>
              <boxGeometry args={[7.6, 0.24, 6.5]} />
            </mesh>
          ))}
        </group>
      )}

      <TowerVolume
        spec={NORTH_TOWER}
        cutawayActive={cutawayActive}
        selectedUnit={selectedUnit}
        hoveredUnit={hoveredUnit}
        materials={materials}
      />
      <TowerVolume
        spec={SOUTH_TOWER}
        cutawayActive={cutawayActive}
        selectedUnit={selectedUnit}
        hoveredUnit={hoveredUnit}
        materials={materials}
      />
    </group>
  );
}
