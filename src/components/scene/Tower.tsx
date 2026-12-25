import { useEffect, useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getFlutedWalnutTexture,
  getLeafSprayTexture,
  getOnyxTexture,
  getTravertineBumpTexture,
  getTravertineTexture,
  getWoodBumpTexture,
  getWoodTexture,
} from '../../utils/proceduralTextures';
import { getUnitById, type ResidenceUnit } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';
import { createTimeOfDayState, sampleTimeOfDay } from '../../utils/timeOfDay';
import { FloorCutaway, NeighborRoofDeck } from './FloorCutaway';

export const FLOOR_HEIGHT = 2.95;
export const PODIUM_HEIGHT = 6.4;

export const NORTH_TOWER = {
  id: 'north' as const,
  position: [-8.2, 0, -2.6] as [number, number, number],
  width: 6.2,
  radius: 5.8,
  floors: 17,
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

  // Slim integrated architectural LED lip tucked subtly along the balcony slab edge
  const ledRim = rotateX(
    new THREE.ExtrudeGeometry(createStadiumRingShape(halfStraight, radius, 1.32, 1.405), {
      depth: 0.068,
      bevelEnabled: false,
      curveSegments: 32,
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
    copperBronze: THREE.MeshStandardMaterial;
    darkCore: THREE.MeshStandardMaterial;
    windowGlow: THREE.MeshStandardMaterial;
    hoverGold: THREE.MeshStandardMaterial;
    leafSpray: THREE.CanvasTexture;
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
      // Architectural blue-hour occupancy (~46–74% softly lit with rich dark glass breaks!)
      const floorWarmth = f >= spec.floors - 2 ? 0.66 + rand() * 0.18 : 0.42 + rand() * 0.34;
      geo.glowOffsets.forEach((g) => {
        if (rand() < floorWarmth) {
          list.push({
            x: g.x,
            y,
            z: g.z,
            angle: g.angle,
            width: g.width * (0.64 + rand() * 0.32),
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
      // Warm layered luxury residential interior tones (cozy amber, champagne, dim dusk curtains)
      color.set(
        g.tint > 0.78
          ? '#f2cf9a'
          : g.tint > 0.42
            ? '#be874b'
            : g.tint > 0.14
              ? '#6b4c2d'
              : '#3c495e'
      );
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
        <mesh geometry={geo.ledRim} material={materials.balconyLed} position={[0, 0.11, 0]} />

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
                  material={idx % 4 === 0 ? materials.copperBronze : materials.bronze}
                  castShadow
                >
                  <boxGeometry args={[idx % 4 === 0 ? 0.3 : 0.16, FLOOR_HEIGHT - 0.18, idx % 4 === 0 ? 0.52 : 0.36]} />
                </mesh>
              ) : null
            )}
            {/* Balcony greenery planters on alternating levels using alpha-cutout olive leaf sprays */}
            {floorNum % 2 === 0 && (
              <>
                {geo.finOffsets
                  .filter((_, i) => (i + floorNum) % 7 === 0)
                  .map((p, idx) => (
                    <group key={`plant-${idx}`} position={[p.x * 1.07, 0.58, p.z * 1.07]}>
                      <mesh position={[0, -0.1, 0]} material={materials.bronze}>
                        <boxGeometry args={[0.72, 0.34, 0.42]} />
                      </mesh>
                      {[0, 1.05, 2.1].map((ry, k) => (
                        <mesh key={k} position={[0, 0.35, 0]} rotation={[0.1, ry, 0]}>
                          <planeGeometry args={[1.15, 1.05]} />
                          <meshStandardMaterial
                            map={materials.leafSpray}
                            color="#ffffff"
                            alphaTest={0.35}
                            side={THREE.DoubleSide}
                            roughness={0.86}
                          />
                        </mesh>
                      ))}
                    </group>
                  ))}
              </>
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
        renderFloor(
          floorNum,
          (isSelectedVolume && floorNum === selectedUnit.level) ||
            (cutawayActive && !isSelectedVolume && floorNum === cutLevel)
        )
      )}

      {isSelectedVolume && (
        <group position={[0, PODIUM_HEIGHT + (selectedUnit.level - 1) * FLOOR_HEIGHT + 0.34, 0]}>
          <FloorCutaway unit={selectedUnit} halfStraight={spec.width} radius={spec.radius} />
        </group>
      )}

      {/* Detailed neighboring tower roof with rectangular turquoise pool on Penthouse view (matches 05_39s!) */}
      {cutawayActive && !isSelectedVolume && (
        <group position={[0, PODIUM_HEIGHT + (cutLevel - 1) * FLOOR_HEIGHT, 0]}>
          <NeighborRoofDeck
            halfStraight={spec.width}
            radius={spec.radius}
            showPool={selectedUnit.category === 'penthouse'}
          />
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
    leafSpray: THREE.CanvasTexture;
  };
}) {
  const canopyGeo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(createRoundedRectShape(23.5, 10.2, 3.4), {
      depth: 0.68,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.1,
      bevelSegments: 3,
      curveSegments: 28,
    });
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  // Crisp glowing warm LED rim line wrapping the rounded canopy underside edge
  const canopyRimGeo = useMemo(() => {
    const outer = createRoundedRectShape(23.1, 9.8, 3.25);
    const inner = createRoundedRectShape(22.5, 9.2, 2.95);
    outer.holes.push(inner);
    const g = new THREE.ExtrudeGeometry(outer, {
      depth: 0.08,
      bevelEnabled: false,
      curveSegments: 28,
    });
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  // Clean recessed warm-white downlight rows matching the original Entrance shot
  const downlights = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let x = -9.6; x <= 9.6; x += 3.2) {
      for (let z = -3.0; z <= 3.0; z += 2.0) {
        pts.push([x, z]);
      }
    }
    return pts;
  }, []);

  return (
    <group>
      {/* Rounded cantilevered brushed-bronze mushroom canopy */}
      <group position={[-0.6, 5.45, 14.3]}>
        <mesh geometry={canopyGeo} material={materials.copperBronze} castShadow receiveShadow />
        {/* Deep dark walnut espresso soffit underside (neutral bounce, zero green tint) */}
        <mesh position={[0, -0.71, 0]}>
          <boxGeometry args={[21.4, 0.09, 8.6]} />
          <meshStandardMaterial color="#261810" roughness={0.94} metalness={0.0} envMapIntensity={0.08} />
        </mesh>
        {/* Continuous warm glowing golden LED edge strip around canopy rim */}
        <mesh geometry={canopyRimGeo} position={[0, -0.7, 0]}>
          <meshStandardMaterial
            color="#fff0d1"
            emissive="#ffca7a"
            emissiveIntensity={1.55}
            toneMapped={false}
          />
        </mesh>
        {/* Sleek small recessed ceiling downlights */}
        {downlights.map(([lx, lz], i) => (
          <mesh key={i} position={[lx, -0.765, lz]} material={materials.canopyLight}>
            <cylinderGeometry args={[0.11, 0.11, 0.03, 14]} />
          </mesh>
        ))}
        {/* Sleek sculptural bronze support columns */}
        {[-8.8, 8.8].map((cx) => (
          <mesh key={cx} position={[cx, -3.05, 3.2]} material={materials.copperBronze} castShadow>
            <cylinderGeometry args={[0.26, 0.3, 5.45, 24]} />
          </mesh>
        ))}
        {/* Soft warm practical canopy downlight fill grazing the drop-off lane & vehicles */}
        <pointLight position={[0, -1.2, 0.8]} intensity={14} distance={18} color="#ffd394" />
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

      {/* Signature square white stone planter moved outside roadway to frame west plaza corner */}
      <group position={[-19.2, 0, 14.5]}>
        <mesh position={[0, 0.48, 0]} material={materials.podiumStone} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.96, 2.5]} />
        </mesh>
        <mesh position={[0, 1.55, 0]} rotation={[0.08, 0, -0.06]} castShadow>
          <cylinderGeometry args={[0.14, 0.24, 1.8, 8]} />
          <meshStandardMaterial color="#584634" roughness={0.94} />
        </mesh>
        <mesh position={[0.35, 2.15, 0.1]} rotation={[0.2, 0.3, -0.55]} castShadow>
          <cylinderGeometry args={[0.06, 0.1, 1.0, 6]} />
          <meshStandardMaterial color="#584634" roughness={0.94} />
        </mesh>
        {[
          [0, 2.8, 0, 0, 0.1, 2.4],
          [0, 2.8, 0, 1.05, -0.1, 2.3],
          [0, 2.85, 0, 2.1, 0.15, 2.25],
          [0.55, 2.55, 0.25, 0.6, 0.25, 1.9],
          [-0.55, 2.55, -0.25, 1.5, -0.2, 1.95],
          [0, 3.15, 0, 0.4, 0.85, 2.0],
        ].map(([x, y, z, ry, rx, sz], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[rx, ry, 0]}>
            <planeGeometry args={[sz, sz]} />
            <meshStandardMaterial
              map={materials.leafSpray}
              color="#ffffff"
              alphaTest={0.35}
              side={THREE.DoubleSide}
              roughness={0.86}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function Tower() {
  const materials = useMemo(() => {
    const woodTex = getWoodTexture();
    const woodBump = getWoodBumpTexture();
    const flutedTex = getFlutedWalnutTexture();
    const travTex = getTravertineTexture();
    const travBump = getTravertineBumpTexture();
    const leafSpray = getLeafSprayTexture();
    const onyxTex = getOnyxTexture();

    return {
      leafSpray,
      slab: new THREE.MeshStandardMaterial({
        map: travTex,
        bumpMap: travBump,
        bumpScale: 0.04,
        color: '#e8dac4',
        roughness: 0.44,
        metalness: 0.08,
      }),
      soffit: new THREE.MeshStandardMaterial({
        map: woodTex,
        bumpMap: woodBump,
        bumpScale: 0.03,
        color: '#7A4A2E',
        roughness: 0.6,
      }),
      flutedWood: new THREE.MeshStandardMaterial({
        map: flutedTex,
        bumpMap: woodBump,
        bumpScale: 0.06,
        color: '#965c34',
        roughness: 0.5,
        metalness: 0.2,
      }),
      copperBronze: new THREE.MeshStandardMaterial({
        color: '#bc8856',
        roughness: 0.28,
        metalness: 0.74,
      }),
      // Luminous smoked bronze-slate architectural curtain-wall glazing reflecting golden-hour sky
      glass: new THREE.MeshPhysicalMaterial({
        color: '#3f4c58',
        roughness: 0.06,
        metalness: 0.48,
        reflectivity: 0.96,
        envMapIntensity: 1.65,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      }),
      glassLight: new THREE.MeshPhysicalMaterial({
        color: '#dbe6f0',
        transparent: true,
        opacity: 0.28,
        roughness: 0.07,
        metalness: 0.22,
      }),
      railing: new THREE.MeshPhysicalMaterial({
        color: '#9bb6c8',
        transparent: true,
        opacity: 0.32,
        roughness: 0.08,
        reflectivity: 0.92,
      }),
      bronze: new THREE.MeshStandardMaterial({
        color: '#754e2f',
        roughness: 0.34,
        metalness: 0.76,
      }),
      darkCore: new THREE.MeshStandardMaterial({
        color: '#322b25',
        roughness: 0.76,
      }),
      podiumStone: new THREE.MeshStandardMaterial({
        map: travTex,
        bumpMap: travBump,
        bumpScale: 0.05,
        color: '#EDE5D7',
        roughness: 0.58,
      }),
      lobbyGlow: new THREE.MeshStandardMaterial({
        map: onyxTex,
        color: '#f5d9aa',
        emissive: '#d89b4c',
        emissiveMap: onyxTex,
        emissiveIntensity: 0.55,
        roughness: 0.34,
      }),
      windowGlow: new THREE.MeshStandardMaterial({
        color: '#f5d7a8',
        emissive: '#e5a95e',
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
        roughness: 0.28,
        toneMapped: true,
      }),
      balconyLed: new THREE.MeshStandardMaterial({
        color: '#f0d29c',
        emissive: '#e8bc76',
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
        toneMapped: true,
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
    // Warm cozy interior light activates softly at golden hour (~17.8) just like the reference launch film!
    const glowFactor = THREE.MathUtils.smoothstep(tod.nightFactor, 0.04, 0.82);
    materials.windowGlow.emissiveIntensity = glowFactor * 1.24;
    materials.windowGlow.opacity = glowFactor * 0.84;
    materials.windowGlow.visible = glowFactor > 0.01;

    // Restrained warm champagne balcony edge graze integrated along slabs at golden hour & night
    materials.balconyLed.emissiveIntensity = glowFactor * 1.18;
    materials.balconyLed.opacity = glowFactor * 0.82;
    materials.balconyLed.visible = glowFactor > 0.02;

    materials.lobbyGlow.emissiveIntensity = THREE.MathUtils.lerp(0.45, 1.12, glowFactor);
    materials.canopyLight.emissiveIntensity = THREE.MathUtils.lerp(0.85, 1.9, glowFactor);
  });

  const bridgeMaxFloors = cutawayActive ? Math.max(0, Math.min(17, selectedUnit.level - 2)) : 17;
  const bridgeFloors = useMemo(
    () => Array.from({ length: Math.max(0, bridgeMaxFloors) }, (_, i) => i + 1),
    [bridgeMaxFloors]
  );

  return (
    <group name="luxury-twin-tower">
      <group name="tower-podium">
        {/* Wider podium left, right & rear wings enclosing a real recessed double-height lobby */}
        <mesh position={[-18.8, PODIUM_HEIGHT * 0.5, 0.2]} material={materials.podiumStone} castShadow receiveShadow>
          <boxGeometry args={[12.8, PODIUM_HEIGHT, 22]} />
        </mesh>
        <mesh position={[17.6, PODIUM_HEIGHT * 0.5, 0.2]} material={materials.podiumStone} castShadow receiveShadow>
          <boxGeometry args={[12.8, PODIUM_HEIGHT, 22]} />
        </mesh>
        <mesh position={[-0.6, PODIUM_HEIGHT * 0.5, -3.2]} material={materials.podiumStone} castShadow receiveShadow>
          <boxGeometry args={[24.4, PODIUM_HEIGHT, 15.2]} />
        </mesh>
        <mesh position={[-0.6, PODIUM_HEIGHT - 0.85, 0.2]} material={materials.flutedWood} castShadow receiveShadow>
          <boxGeometry args={[49.8, 1.55, 22.8]} />
        </mesh>
        <mesh position={[-0.6, PODIUM_HEIGHT + 0.12, 0.2]} material={materials.slab} castShadow receiveShadow>
          <boxGeometry args={[51.2, 0.46, 23.8]} />
        </mesh>
        {/* Warm recessed champagne-bronze podium fascia LED graze wrapping the terrace edge */}
        <mesh position={[-0.6, PODIUM_HEIGHT - 0.12, 12.06]} material={materials.balconyLed}>
          <boxGeometry args={[50.8, 0.09, 0.08]} />
        </mesh>
        <mesh position={[-0.6, PODIUM_HEIGHT - 0.12, -11.66]} material={materials.balconyLed}>
          <boxGeometry args={[50.8, 0.09, 0.08]} />
        </mesh>
        {/* Richer landscaped podium rooftop garden planters with warm subtle accent glow */}
        {[-22, -18, -14, 13, 17, 21].map((px) => (
          <group key={px} position={[px, PODIUM_HEIGHT + 0.56, 10.6]}>
            <mesh material={materials.bronze} castShadow>
              <boxGeometry args={[3.2, 0.52, 1.35]} />
            </mesh>
            {[0, 0.9, 1.8, 2.6].map((ry, k) => (
              <mesh key={k} position={[(k - 1.5) * 0.72, 0.9, (k % 2 - 0.5) * 0.22]} rotation={[0.1, ry, 0]}>
                <planeGeometry args={[1.85, 1.65]} />
                <meshStandardMaterial
                  map={materials.leafSpray}
                  color="#d2dac2"
                  alphaTest={0.35}
                  side={THREE.DoubleSide}
                  roughness={0.86}
                />
              </mesh>
            ))}
            <mesh position={[0, 0.3, 0.58]} material={materials.canopyLight}>
              <sphereGeometry args={[0.075, 8, 8]} />
            </mesh>
          </group>
        ))}

        {/* True recessed double-height furnished lobby visible through floor-to-ceiling glass */}
        <group name="furnished-lobby" position={[-0.6, 0, 7.0]}>
          {/* Cream marble lobby floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} receiveShadow>
            <planeGeometry args={[24.2, 6.4]} />
            <meshStandardMaterial color="#f2ebe0" roughness={0.22} metalness={0.05} />
          </mesh>
          {/* Warm glowing fluted walnut & travertine back feature wall (in front of rear stone block z=+4.4!) */}
          <mesh position={[0, 2.55, -2.35]} material={materials.flutedWood}>
            <boxGeometry args={[24.2, 5.1, 0.22]} />
          </mesh>
          {/* Backlit veined honey-amber onyx focal wall framed with slim bronze mullions */}
          <mesh position={[0, 2.6, -2.2]} material={materials.lobbyGlow}>
            <boxGeometry args={[8.4, 3.2, 0.06]} />
          </mesh>
          {[-4.2, -1.4, 1.4, 4.2].map((ox) => (
            <mesh key={`onyx-rib-${ox}`} position={[ox, 2.6, -2.14]} material={materials.bronze}>
              <boxGeometry args={[0.09, 3.28, 0.08]} />
            </mesh>
          ))}
          {[1.0, 4.2].map((oy) => (
            <mesh key={`onyx-rail-${oy}`} position={[0, oy, -2.14]} material={materials.bronze}>
              <boxGeometry args={[8.5, 0.09, 0.08]} />
            </mesh>
          ))}
          {/* Curved-front concierge reception desk */}
          <mesh position={[0, 0.6, -1.0]} material={materials.podiumStone} castShadow>
            <boxGeometry args={[5.4, 1.12, 1.0]} />
          </mesh>
          <mesh position={[0, 1.18, -1.0]} material={materials.copperBronze}>
            <boxGeometry args={[5.55, 0.08, 1.12]} />
          </mesh>
          {/* Lobby lounge seating clusters (left & right) */}
          {[-7.4, 7.4].map((lx) => (
            <group key={lx} position={[lx, 0, -0.3]}>
              <mesh position={[0, 0.26, 0]} material={materials.podiumStone}>
                <cylinderGeometry args={[0.92, 0.85, 0.38, 22]} />
              </mesh>
              {[-1.5, 1.5].map((cx) => (
                <group key={cx} position={[cx, 0, 0.2]}>
                  <mesh position={[0, 0.32, 0]} material={materials.slab}>
                    <boxGeometry args={[0.95, 0.42, 0.88]} />
                  </mesh>
                  <mesh position={[0, 0.62, -0.32]} material={materials.copperBronze}>
                    <boxGeometry args={[0.95, 0.42, 0.2]} />
                  </mesh>
                </group>
              ))}
              {/* Indoor lobby planters with textured alpha-cutout olive foliage */}
              <mesh position={[lx < 0 ? -2.8 : 2.8, 0.45, -1.2]} material={materials.bronze}>
                <cylinderGeometry args={[0.36, 0.28, 0.84, 16]} />
              </mesh>
              {[0, 1.05, 2.1].map((ry, k) => (
                <mesh key={k} position={[lx < 0 ? -2.8 : 2.8, 1.38, -1.2]} rotation={[0.12, ry, 0]}>
                  <planeGeometry args={[1.45, 1.45]} />
                  <meshStandardMaterial
                    map={materials.leafSpray}
                    color="#ffffff"
                    alphaTest={0.35}
                    side={THREE.DoubleSide}
                    roughness={0.86}
                  />
                </mesh>
              ))}
            </group>
          ))}
          {/* Glowing brass ring chandeliers suspended inside the lobby */}
          {[-6.5, 0, 6.5].map((cx) => (
            <mesh key={cx} position={[cx, 4.15, 0.2]} rotation={[Math.PI / 2, 0, 0]} material={materials.canopyLight}>
              <torusGeometry args={[1.35, 0.055, 8, 32]} />
            </mesh>
          ))}
          <pointLight position={[0, 3.8, 0.5]} intensity={24} distance={20} color="#FFC777" />
          <pointLight position={[-7.5, 3.6, 0.4]} intensity={14} distance={15} color="#ffd592" />
          <pointLight position={[7.5, 3.6, 0.4]} intensity={14} distance={15} color="#ffd592" />
        </group>

        {/* Clear floor-to-ceiling bronze-mullioned front glass curtain wall */}
        <mesh position={[-0.6, 2.55, 10.22]}>
          <boxGeometry args={[24, 5.05, 0.08]} />
          <meshPhysicalMaterial
            color="#d8ebfa"
            transparent
            opacity={0.18}
            roughness={0.06}
            metalness={0.22}
          />
        </mesh>
        {[-12, -9, -6, -3, 0, 3, 6, 9, 12].map((x) => (
          <mesh key={x} position={[x - 0.6, 2.6, 10.34]} material={materials.bronze} castShadow>
            <boxGeometry args={[0.16, 5.15, 0.22]} />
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
          {/* Warm architectural vertical bronze reveal lighting spine between the twin towers */}
          {[-0.65, 0.65].map((sx) => (
            <mesh key={`spine-${sx}`} position={[sx, (bridgeMaxFloors * FLOOR_HEIGHT) / 2, 3.16]} material={materials.balconyLed}>
              <boxGeometry args={[0.14, bridgeMaxFloors * FLOOR_HEIGHT - 0.8, 0.08]} />
            </mesh>
          ))}
          {bridgeFloors.map((f) => (
            <mesh key={f} position={[0, f * FLOOR_HEIGHT - 0.12, 0]} material={materials.copperBronze}>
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
