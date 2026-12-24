import { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ResidenceUnit } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';
import {
  getBoucleTexture,
  getFlutedWalnutTexture,
  getMarbleTexture,
  getOnyxTexture,
  getPoolTileTexture,
  getWoodTexture,
} from '../../utils/proceduralTextures';

interface FloorCutawayProps {
  unit: ResidenceUnit;
  halfStraight: number;
  radius: number;
}

export function FloorCutaway({ unit, halfStraight, radius }: FloorCutawayProps) {
  const poolMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const enterRoom = useAppStore((s) => s.enterRoom);
  const bookingOpen = useAppStore((s) => s.bookingOpen);
  const isPenthouse = unit.hasPool || unit.category === 'penthouse';

  const mats = useMemo(() => {
    const marble = getMarbleTexture();
    const wood = getWoodTexture();
    const fluted = getFlutedWalnutTexture();
    const onyx = getOnyxTexture();
    const boucle = getBoucleTexture();
    const poolTile = getPoolTileTexture();

    return {
      marbleFloor: new THREE.MeshStandardMaterial({ map: marble, color: '#f3ede3', roughness: 0.24, metalness: 0.05 }),
      woodFloor: new THREE.MeshStandardMaterial({ map: wood, color: '#ab7f55', roughness: 0.56 }),
      terraceDeck: new THREE.MeshStandardMaterial({ map: wood, color: '#c4ab8a', roughness: 0.72 }),
      flutedWall: new THREE.MeshStandardMaterial({ map: fluted, color: '#9c6e46', roughness: 0.58 }),
      wall: new THREE.MeshStandardMaterial({ color: '#f0e9dd', roughness: 0.76 }),
      wallCap: new THREE.MeshStandardMaterial({ color: '#1b1714', roughness: 0.68 }),
      creamFabric: new THREE.MeshStandardMaterial({ map: boucle, color: '#f4efe6', roughness: 0.9 }),
      orangeAccent: new THREE.MeshStandardMaterial({ color: '#c9652f', roughness: 0.74 }),
      emeraldAccent: new THREE.MeshStandardMaterial({ color: '#247566', roughness: 0.72 }),
      walnut: new THREE.MeshStandardMaterial({ map: wood, color: '#5c3b23', roughness: 0.54 }),
      rug: new THREE.MeshStandardMaterial({ map: boucle, color: '#d4c8b3', roughness: 0.96 }),
      whiteCeramic: new THREE.MeshStandardMaterial({ color: '#fcfbf8', roughness: 0.14, metalness: 0.08 }),
      onyxGlow: new THREE.MeshStandardMaterial({
        map: onyx,
        emissiveMap: onyx,
        emissive: '#e8a252',
        emissiveIntensity: 0.65,
        roughness: 0.28,
      }),
      fireGlow: new THREE.MeshStandardMaterial({
        color: '#ffa84a',
        emissive: '#ff7b1c',
        emissiveIntensity: 1.75,
        toneMapped: false,
      }),
      lampGlow: new THREE.MeshStandardMaterial({
        color: '#fff4de',
        emissive: '#ffd592',
        emissiveIntensity: 1.35,
        toneMapped: false,
      }),
      gold: new THREE.MeshStandardMaterial({ color: '#c19a45', roughness: 0.28, metalness: 0.86 }),
      darkStone: new THREE.MeshStandardMaterial({ color: '#2b2622', roughness: 0.48 }),
      glassPane: new THREE.MeshPhysicalMaterial({
        color: '#a8c6d4',
        transparent: true,
        opacity: 0.3,
        roughness: 0.08,
      }),
      leaf: new THREE.MeshStandardMaterial({ color: '#456b34', roughness: 0.84 }),
      poolTileMat: new THREE.MeshStandardMaterial({
        map: poolTile,
        color: '#1da5b6',
        emissive: '#118394',
        emissiveIntensity: 0.42,
        roughness: 0.26,
        metalness: 0.08,
      }),
    };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (poolMatRef.current) {
      poolMatRef.current.emissiveIntensity = 0.44 + Math.sin(t * 2.1) * 0.08;
    }
    if (rippleRef.current) {
      const s = 1 + ((t * 0.38) % 1) * 1.1;
      rippleRef.current.scale.set(s, s, 1);
      (rippleRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - ((t * 0.38) % 1)) * 0.38;
    }
  });

  const w = halfStraight * 1.68;
  const d = radius * 1.54;
  const wallH = 1.98;

  const Wall = ({ pos, size }: { pos: [number, number, number]; size: [number, number, number] }) => (
    <group position={pos}>
      <mesh material={mats.wall} castShadow receiveShadow>
        <boxGeometry args={size} />
      </mesh>
      <mesh position={[0, size[1] * 0.5 + 0.03, 0]} material={mats.wallCap}>
        <boxGeometry args={[size[0] + 0.03, 0.06, size[2] + 0.03]} />
      </mesh>
    </group>
  );

  // Curved multi-segment sofa builder for cutaway living room
  const sofaSegs = [-0.52, -0.26, 0, 0.26, 0.52];

  return (
    <group position={[0, 0.05, 0]} name={`cutaway-${unit.id}`}>
      {/* Veined Calacatta marble living floor */}
      <mesh position={[0, 0.04, 0]} receiveShadow material={mats.marbleFloor}>
        <boxGeometry args={[w, 0.08, d]} />
      </mesh>

      {/* Curved teak wood terrace decks */}
      <mesh position={[halfStraight + 1.0, 0.03, 0]} receiveShadow material={mats.terraceDeck}>
        <cylinderGeometry args={[radius * 0.88, radius * 0.88, 0.08, 36]} />
      </mesh>
      <mesh position={[-(halfStraight + 1.0), 0.03, 0]} receiveShadow material={mats.terraceDeck}>
        <cylinderGeometry args={[radius * 0.82, radius * 0.82, 0.08, 36]} />
      </mesh>

      {/* Warm plank oak bedroom floors */}
      <mesh position={[-3.35, 0.085, -2.2]} receiveShadow material={mats.woodFloor}>
        <boxGeometry args={[3.9, 0.02, 4.6]} />
      </mesh>
      <mesh position={[3.35, 0.085, -2.2]} receiveShadow material={mats.woodFloor}>
        <boxGeometry args={[3.9, 0.02, 4.6]} />
      </mesh>

      {/* Architectural partition walls with dark section-cut caps */}
      <Wall pos={[0, wallH * 0.5, -d * 0.48]} size={[w, wallH, 0.22]} />
      <Wall pos={[-1.5, wallH * 0.5, -2.0]} size={[0.2, wallH, 4.9]} />
      <Wall pos={[1.5, wallH * 0.5, -2.0]} size={[0.2, wallH, 4.9]} />
      <Wall pos={[-3.45, wallH * 0.5, 0.35]} size={[3.9, wallH, 0.2]} />
      <Wall pos={[3.45, wallH * 0.5, 0.35]} size={[3.9, wallH, 0.2]} />

      {/* Center fluted walnut + backlit onyx feature wall */}
      <mesh position={[0, 0.96, -4.55]} material={mats.flutedWall} castShadow>
        <boxGeometry args={[2.75, 1.88, 0.22]} />
      </mesh>
      <mesh position={[0, 1.04, -4.43]} material={mats.onyxGlow}>
        <boxGeometry args={[1.85, 1.15, 0.08]} />
      </mesh>

      {/* --- LIVING ROOM / GRAND SALON (Front center) --- */}
      <group position={[0.1, 0.08, 2.55]}>
        <mesh position={[0, 0.02, 0]} receiveShadow material={mats.rug}>
          <cylinderGeometry args={[2.6, 2.6, 0.04, 36]} />
        </mesh>

        {/* Smooth multi-segment curved bouclé sofa */}
        <group position={[0, 0, -0.15]}>
          {sofaSegs.map((a, idx) => {
            const r = 1.95;
            const x = Math.sin(a) * r;
            const z = Math.cos(a) * r;
            return (
              <group key={idx} position={[x, 0, z]} rotation={[0, a, 0]}>
                <mesh position={[0, 0.28, 0]} material={mats.creamFabric} castShadow>
                  <boxGeometry args={[0.72, 0.42, 0.85]} />
                </mesh>
                <mesh position={[0, 0.58, 0.32]} material={mats.creamFabric} castShadow>
                  <boxGeometry args={[0.72, 0.44, 0.22]} />
                </mesh>
                {(idx === 1 || idx === 3) && (
                  <mesh position={[0, 0.55, 0.14]} rotation={[0.15, 0, idx === 1 ? 0.12 : -0.12]} material={mats.orangeAccent}>
                    <boxGeometry args={[0.38, 0.26, 0.16]} />
                  </mesh>
                )}
              </group>
            );
          })}
        </group>

        {/* Round travertine fire coffee table with glass ring */}
        <mesh position={[0, 0.24, -0.1]} material={mats.darkStone} castShadow>
          <cylinderGeometry args={[0.74, 0.62, 0.42, 28]} />
        </mesh>
        <mesh position={[0, 0.46, -0.1]} material={mats.fireGlow}>
          <cylinderGeometry args={[0.24, 0.24, 0.06, 18]} />
        </mesh>
        <mesh position={[0, 0.54, -0.1]} rotation={[Math.PI / 2, 0, 0]} material={mats.glassPane}>
          <torusGeometry args={[0.34, 0.03, 8, 24]} />
        </mesh>

        {/* Sculptural orange lounge chair */}
        <group position={[1.95, 0, -0.85]} rotation={[0, -0.9, 0]}>
          <mesh position={[0, 0.28, 0]} material={mats.orangeAccent} castShadow>
            <cylinderGeometry args={[0.45, 0.38, 0.42, 20]} />
          </mesh>
          <mesh position={[0, 0.56, 0.24]} material={mats.orangeAccent}>
            <boxGeometry args={[0.7, 0.36, 0.2]} />
          </mesh>
        </group>
      </group>

      {/* --- MASTER BEDROOM (Back left) --- */}
      <group position={[-3.45, 0.09, -2.2]}>
        <mesh position={[0, 0.02, 0]} material={mats.rug}>
          <boxGeometry args={[3.0, 0.03, 2.7]} />
        </mesh>
        {/* Layered king platform bed */}
        <mesh position={[0, 0.2, -0.45]} material={mats.walnut} castShadow>
          <boxGeometry args={[2.15, 0.24, 2.25]} />
        </mesh>
        <mesh position={[0, 0.4, -0.45]} material={mats.creamFabric} castShadow>
          <boxGeometry args={[1.95, 0.26, 2.05]} />
        </mesh>
        {/* Folded terracotta throw blanket */}
        <mesh position={[0, 0.54, 0.2]} material={mats.orangeAccent}>
          <boxGeometry args={[1.96, 0.06, 0.65]} />
        </mesh>
        {/* 4 layered pillows */}
        {[-0.48, 0.48].map((px) => (
          <group key={px}>
            <mesh position={[px, 0.6, -1.16]} material={mats.creamFabric}>
              <boxGeometry args={[0.74, 0.22, 0.32]} />
            </mesh>
            <mesh position={[px, 0.58, -0.9]} material={mats.emeraldAccent}>
              <boxGeometry args={[0.48, 0.18, 0.22]} />
            </mesh>
          </group>
        ))}
        {/* Backlit golden onyx headboard wall */}
        <mesh position={[0, 0.92, -1.52]} material={mats.onyxGlow}>
          <boxGeometry args={[2.65, 1.38, 0.14]} />
        </mesh>
        {/* Emerald tufted bench */}
        <mesh position={[0, 0.28, 0.96]} material={mats.emeraldAccent} castShadow>
          <boxGeometry args={[1.6, 0.32, 0.44]} />
        </mesh>
        {/* Nightstands with glowing bedside globe lamps */}
        {[-1.3, 1.3].map((nx) => (
          <group key={nx} position={[nx, 0, -1.18]}>
            <mesh position={[0, 0.24, 0]} material={mats.walnut} castShadow>
              <boxGeometry args={[0.44, 0.44, 0.4]} />
            </mesh>
            <mesh position={[0, 0.56, 0]} material={mats.lampGlow}>
              <sphereGeometry args={[0.1, 12, 10]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* --- KITCHEN & DINING (Back center) --- */}
      <group position={[0, 0.09, -2.15]}>
        {/* Waterfall Calacatta marble island */}
        <mesh position={[0, 0.44, 0.9]} material={mats.walnut} castShadow>
          <boxGeometry args={[2.1, 0.82, 0.88]} />
        </mesh>
        <mesh position={[0, 0.87, 0.9]} material={mats.whiteCeramic}>
          <boxGeometry args={[2.22, 0.06, 0.96]} />
        </mesh>
        {/* Dining table with centerpiece vase */}
        <mesh position={[0, 0.42, -1.05]} material={isPenthouse ? mats.whiteCeramic : mats.walnut} castShadow>
          <boxGeometry args={[2.35, 0.1, 1.15]} />
        </mesh>
        <mesh position={[0, 0.58, -1.05]} material={mats.gold}>
          <cylinderGeometry args={[0.12, 0.1, 0.22, 12]} />
        </mesh>
        <mesh position={[0, 0.78, -1.05]} material={mats.leaf}>
          <sphereGeometry args={[0.18, 10, 8]} />
        </mesh>
        {[-0.82, 0, 0.82].map((cx) => (
          <group key={cx}>
            <mesh position={[cx, 0.26, -1.8]} material={mats.orangeAccent}>
              <boxGeometry args={[0.42, 0.44, 0.42]} />
            </mesh>
            <mesh position={[cx, 0.26, -0.3]} material={mats.orangeAccent}>
              <boxGeometry args={[0.42, 0.44, 0.42]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* --- GUEST SUITE (Back right) --- */}
      <group position={[3.45, 0.09, -2.2]}>
        <mesh position={[0, 0.2, -0.4]} material={mats.walnut} castShadow>
          <boxGeometry args={[1.95, 0.22, 2.08]} />
        </mesh>
        <mesh position={[0, 0.38, -0.4]} material={mats.creamFabric} castShadow>
          <boxGeometry args={[1.8, 0.24, 1.92]} />
        </mesh>
        <mesh position={[0, 0.51, 0.22]} material={mats.orangeAccent}>
          <boxGeometry args={[1.82, 0.05, 0.58]} />
        </mesh>
        <mesh position={[0, 0.74, -1.42]} material={mats.flutedWall}>
          <boxGeometry args={[2.35, 1.15, 0.14]} />
        </mesh>
        <mesh position={[0, 0.24, 0.92]} material={mats.orangeAccent}>
          <boxGeometry args={[1.4, 0.34, 0.38]} />
        </mesh>
      </group>

      {/* --- SPA BATH (Front left corner) --- */}
      <group position={[-3.65, 0.09, 2.3]}>
        {/* Sculpted oval freestanding soaking tub */}
        <mesh position={[-0.75, 0.34, 0.55]} scale={[1.0, 1.0, 1.38]} material={mats.whiteCeramic} castShadow>
          <cylinderGeometry args={[0.56, 0.46, 0.62, 24]} />
        </mesh>
        {/* Frameless glass walk-in shower enclosure */}
        <mesh position={[-1.4, 0.9, -0.95]} material={mats.glassPane}>
          <boxGeometry args={[0.06, 1.75, 1.55]} />
        </mesh>
        {/* Floating fluted walnut double vanity */}
        <mesh position={[0.45, 0.42, -1.25]} material={mats.flutedWall} castShadow>
          <boxGeometry args={[2.25, 0.46, 0.58]} />
        </mesh>
        <mesh position={[0.45, 0.67, -1.25]} material={mats.whiteCeramic}>
          <boxGeometry args={[2.32, 0.05, 0.62]} />
        </mesh>
        {[-0.22, 1.12].map((vx) => (
          <group key={vx} position={[vx, 0.78, -1.25]}>
            <mesh material={mats.whiteCeramic}>
              <cylinderGeometry args={[0.24, 0.19, 0.15, 18]} />
            </mesh>
            <mesh position={[0, 0.12, -0.18]} material={mats.gold}>
              <cylinderGeometry args={[0.02, 0.02, 0.16, 8]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* --- EAST CURVED TERRACE --- */}
      <group position={[halfStraight + 1.0, 0.09, 0]}>
        {isPenthouse ? (
          <group position={[0.25, 0, -0.25]}>
            <mesh position={[0, 0.34, 0]} material={mats.whiteCeramic} castShadow receiveShadow>
              <cylinderGeometry args={[2.55, 2.65, 0.68, 36]} />
            </mesh>
            <mesh position={[0, 0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[2.18, 36]} />
              <primitive object={mats.poolTileMat} ref={poolMatRef} attach="material" />
            </mesh>
            <mesh ref={rippleRef} position={[0, 0.73, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.9, 1.02, 32]} />
              <meshBasicMaterial color="#dcf8ff" transparent opacity={0.35} depthWrite={false} />
            </mesh>
            <mesh position={[0, 0.73, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.whiteCeramic}>
              <torusGeometry args={[2.32, 0.18, 12, 40]} />
            </mesh>
            {/* Sun loungers with rolled towels */}
            {[-2.85, 2.85].map((lz) => (
              <group key={lz} position={[-1.4, 0, lz]} rotation={[0, lz > 0 ? -0.35 : 0.35, 0]}>
                <mesh position={[0, 0.22, 0]} material={mats.creamFabric} castShadow>
                  <boxGeometry args={[1.65, 0.26, 0.68]} />
                </mesh>
                <mesh position={[-0.45, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.orangeAccent}>
                  <cylinderGeometry args={[0.09, 0.09, 0.42, 10]} />
                </mesh>
              </group>
            ))}
          </group>
        ) : (
          <group position={[0.4, 0, 0]}>
            <mesh position={[0, 0.14, 0]} material={mats.creamFabric} castShadow>
              <cylinderGeometry args={[2.35, 2.35, 0.26, 36]} />
            </mesh>
            <mesh position={[0, 0.38, 0]} material={mats.darkStone}>
              <cylinderGeometry args={[1.45, 1.45, 0.28, 32]} />
            </mesh>
            <mesh position={[0, 0.54, 0]} material={mats.fireGlow}>
              <cylinderGeometry args={[0.36, 0.36, 0.08, 18]} />
            </mesh>
            {/* Curved lounge throw pillows */}
            {[0.8, 2.1, 3.6, 5.1].map((a, idx) => (
              <mesh
                key={idx}
                position={[Math.cos(a) * 1.9, 0.36, Math.sin(a) * 1.9]}
                rotation={[0, -a, 0]}
                material={idx % 2 === 0 ? mats.orangeAccent : mats.emeraldAccent}
              >
                <boxGeometry args={[0.32, 0.24, 0.42]} />
              </mesh>
            ))}
          </group>
        )}

        {/* Lush terrace planters */}
        {[
          [-0.6, 3.6],
          [-0.6, -3.6],
        ].map(([px, pz], i) => (
          <group key={i} position={[px, 0, pz]}>
            <mesh position={[0, 0.35, 0]} material={mats.darkStone}>
              <cylinderGeometry args={[0.38, 0.28, 0.68, 14]} />
            </mesh>
            <mesh position={[0, 1.05, 0]} material={mats.leaf} castShadow>
              <sphereGeometry args={[0.72, 12, 10]} />
            </mesh>
            <mesh position={[0.3, 0.9, 0.2]} material={mats.leaf}>
              <sphereGeometry args={[0.45, 10, 8]} />
            </mesh>
          </group>
        ))}
      </group>

      <pointLight position={[0, 3.6, 2.4]} intensity={16} distance={18} color="#ffdfb0" />
      <pointLight position={[0, 3.6, -2.0]} intensity={14} distance={16} color="#ffe3bc" />

      {/* Compact circular numbered room pins (matching video reference) with hover label */}
      {!bookingOpen &&
        unit.rooms.map((room, idx) => {
          const pinCoords: Record<string, [number, number, number]> = {
            '14b-living': [0.1, 2.35, 2.55],
            '14b-master': [-3.45, 2.35, -2.25],
            '14b-kitchen': [0, 2.35, -2.15],
            '14b-guest': [3.45, 2.35, -2.25],
            '14b-spa': [-3.25, 2.35, 2.45],
            'ph20-grand-salon': [0.1, 2.35, 2.55],
            'ph20-sky-spa': [halfStraight + 1.25, 2.25, -0.25],
            'ph20-dining': [0, 2.35, -2.15],
            'ph20-suite': [-3.45, 2.35, -2.25],
          };
          const fallback: [number, number, number] = [(idx - (unit.rooms.length - 1) / 2) * 2.8, 2.35, 1.5];
          const pos = pinCoords[room.id] ?? fallback;
          return (
            <Html key={room.id} position={pos} center style={{ pointerEvents: 'auto' }}>
              <button
                type="button"
                onClick={() => enterRoom(room.id)}
                aria-label={`${room.number} ${room.name}`}
                className="group relative flex h-8 w-8 select-none items-center justify-center rounded-full border border-[#F2EDE3]/70 bg-[#17130F]/92 text-[10px] font-semibold tabular-nums text-[#F2EDE3] shadow-[0_8px_20px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all hover:scale-110 hover:border-[#C19A45] hover:bg-[#C19A45] hover:text-[#14213D]"
              >
                <span>{room.number}</span>
                {/* Hover tooltip label — hidden by default so pins NEVER collide */}
                <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#F2EDE3]/20 bg-[#17130F]/95 px-2.5 py-1 text-[10px] font-medium tracking-[0.04em] text-[#F2EDE3] opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                  {room.name}
                </span>
              </button>
            </Html>
          );
        })}
    </group>
  );
}
