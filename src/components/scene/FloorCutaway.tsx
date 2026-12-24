import { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ResidenceUnit } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';
import { HotspotPin } from '../ui/HotspotPin';
import {
  getBoucleTexture,
  getFlutedWalnutTexture,
  getLeafSprayTexture,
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

/**
 * Full-footprint luxury floorplate cutaway filling the curved stadium slab right out to the glass railing.
 * Features dark perimeter railing posts, walls with real doorway openings, rugs, curtains, lamps, plants,
 * outdoor chairs, round living-room sofa, circular fire lounge (14B), and round turquoise jacuzzi (PH 20).
 */
export function FloorCutaway({ unit, halfStraight, radius }: FloorCutawayProps) {
  const poolMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const enterRoom = useAppStore((s) => s.enterRoom);
  const hoveredRoomId = useAppStore((s) => s.hoveredRoomId);
  const setHoveredRoom = useAppStore((s) => s.setHoveredRoom);
  const bookingOpen = useAppStore((s) => s.bookingOpen);
  const isPenthouse = unit.hasPool || unit.category === 'penthouse';

  const mats = useMemo(() => {
    const marble = getMarbleTexture();
    const wood = getWoodTexture();
    const fluted = getFlutedWalnutTexture();
    const onyx = getOnyxTexture();
    const boucle = getBoucleTexture();
    const poolTile = getPoolTileTexture();
    const leafTex = getLeafSprayTexture();

    return {
      marbleFloor: new THREE.MeshStandardMaterial({ map: marble, color: '#e8ddd0', roughness: 0.24, metalness: 0.05 }),
      woodFloor: new THREE.MeshStandardMaterial({ map: wood, color: '#ad7d52', roughness: 0.56 }),
      terraceDeck: new THREE.MeshStandardMaterial({ map: wood, color: '#b8946e', roughness: 0.72 }),
      flutedWall: new THREE.MeshStandardMaterial({ map: fluted, color: '#9c6e46', roughness: 0.56 }),
      wall: new THREE.MeshStandardMaterial({ color: '#F1E9DA', roughness: 0.74 }),
      wallCap: new THREE.MeshStandardMaterial({ color: '#241e19', roughness: 0.65 }),
      creamFabric: new THREE.MeshStandardMaterial({ map: boucle, color: '#f6f1e8', roughness: 0.88 }),
      curtain: new THREE.MeshStandardMaterial({
        color: '#f2eadb',
        roughness: 0.92,
        transparent: true,
        opacity: 0.76,
      }),
      orangeAccent: new THREE.MeshStandardMaterial({ color: '#d06c34', roughness: 0.72 }),
      emeraldAccent: new THREE.MeshStandardMaterial({ color: '#257d6e', roughness: 0.7 }),
      walnut: new THREE.MeshStandardMaterial({ map: wood, color: '#6b4428', roughness: 0.52 }),
      rug: new THREE.MeshStandardMaterial({ map: boucle, color: '#dfd3be', roughness: 0.96 }),
      whiteCeramic: new THREE.MeshStandardMaterial({ color: '#fdfcf9', roughness: 0.14, metalness: 0.08 }),
      onyxGlow: new THREE.MeshStandardMaterial({
        map: onyx,
        emissiveMap: onyx,
        emissive: '#f0a852',
        emissiveIntensity: 0.7,
        roughness: 0.26,
      }),
      fireGlow: new THREE.MeshStandardMaterial({
        color: '#ffa84a',
        emissive: '#ff7b1c',
        emissiveIntensity: 1.85,
        toneMapped: false,
      }),
      lampGlow: new THREE.MeshStandardMaterial({
        color: '#fff6e4',
        emissive: '#ffd592',
        emissiveIntensity: 1.45,
        toneMapped: false,
      }),
      gold: new THREE.MeshStandardMaterial({ color: '#D4A84F', roughness: 0.26, metalness: 0.86 }),
      darkPost: new THREE.MeshStandardMaterial({ color: '#2b241d', roughness: 0.42, metalness: 0.68 }),
      glassPane: new THREE.MeshPhysicalMaterial({
        color: '#b0d4e6',
        transparent: true,
        opacity: 0.3,
        roughness: 0.08,
      }),
      leafCard: new THREE.MeshStandardMaterial({
        map: leafTex,
        color: '#ffffff',
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.86,
      }),
      poolTileMat: new THREE.MeshStandardMaterial({
        map: poolTile,
        color: '#2FA7B8',
        emissive: '#18889a',
        emissiveIntensity: 0.45,
        roughness: 0.22,
        metalness: 0.12,
      }),
    };
  }, []);

  // Full stadium floor shape extending right out to the balcony glass railing!
  const { marbleBaseGeo, railingPostPts } = useMemo(() => {
    const base = new THREE.ExtrudeGeometry(createStadiumShape(halfStraight, radius, 1.15), {
      depth: 0.1,
      bevelEnabled: false,
      curveSegments: 32,
    });
    base.rotateX(Math.PI / 2);

    const railContour = createStadiumShape(halfStraight, radius, 1.28);
    const pts = railContour.getSpacedPoints(26).slice(0, -1);
    return { marbleBaseGeo: base, railingPostPts: pts };
  }, [halfStraight, radius]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (poolMatRef.current) {
      poolMatRef.current.emissiveIntensity = 0.46 + Math.sin(t * 2.1) * 0.08;
    }
    if (rippleRef.current) {
      const s = 1 + ((t * 0.38) % 1) * 1.1;
      rippleRef.current.scale.set(s, s, 1);
      (rippleRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - ((t * 0.38) % 1)) * 0.42;
    }
  });

  const wallH = 2.02;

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

  // Reusable curtain pair framing panoramic window edges
  const Curtain = ({ pos, rotY = 0 }: { pos: [number, number, number]; rotY?: number }) => (
    <mesh position={pos} rotation={[0, rotY, 0]} material={mats.curtain}>
      <boxGeometry args={[0.95, 1.88, 0.14]} />
    </mesh>
  );

  // Reusable leafy potted plant using alpha-cutout olive leaf sprays
  const Plant = ({ pos, scale = 1 }: { pos: [number, number, number]; scale?: number }) => (
    <group position={pos} scale={[scale, scale, scale]}>
      <mesh position={[0, 0.34, 0]} material={mats.darkPost}>
        <cylinderGeometry args={[0.32, 0.24, 0.65, 14]} />
      </mesh>
      {[0, 1.05, 2.1].map((ry, i) => (
        <mesh key={i} position={[0, 1.05, 0]} rotation={[0.12, ry, 0]} material={mats.leafCard}>
          <planeGeometry args={[1.25, 1.25]} />
        </mesh>
      ))}
    </group>
  );

  // Reusable standing brass floor lamp with warm glowing shade
  const FloorLamp = ({ pos }: { pos: [number, number, number] }) => (
    <group position={pos}>
      <mesh position={[0, 0.04, 0]} material={mats.gold}>
        <cylinderGeometry args={[0.2, 0.22, 0.06, 14]} />
      </mesh>
      <mesh position={[0, 0.78, 0]} material={mats.gold}>
        <cylinderGeometry args={[0.025, 0.025, 1.48, 8]} />
      </mesh>
      <mesh position={[0, 1.54, 0]} material={mats.lampGlow}>
        <cylinderGeometry args={[0.2, 0.26, 0.28, 16]} />
      </mesh>
    </group>
  );

  // Smooth round curved sofa segments for living room
  const sofaSegs = [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72];

  return (
    <group position={[0, 0.05, 0]} name={`cutaway-${unit.id}`}>
      {/* Full stadium marble base filling right out to the curved glass railing */}
      <mesh geometry={marbleBaseGeo} position={[0, 0.1, 0]} receiveShadow material={mats.marbleFloor} />

      {/* Warm oak floors filling the whole left master/spa suite & right guest/dining wings (no bare white corners!) */}
      <mesh position={[-5.4, 0.115, -1.0]} receiveShadow material={mats.woodFloor}>
        <boxGeometry args={[7.4, 0.02, 9.2]} />
      </mesh>
      <mesh position={[-7.6, 0.112, 0.2]} receiveShadow material={mats.woodFloor}>
        <cylinderGeometry args={[radius - 0.1, radius - 0.1, 0.02, 32]} />
      </mesh>
      <mesh position={[2.8, 0.115, -2.5]} receiveShadow material={mats.woodFloor}>
        <boxGeometry args={[4.8, 0.02, 5.4]} />
      </mesh>

      {/* Teak deck curving right around east terrace & outdoor lounge/pool */}
      <mesh position={[halfStraight + 0.6, 0.112, 0]} receiveShadow material={mats.terraceDeck}>
        <cylinderGeometry args={[radius + 0.85, radius + 0.85, 0.025, 36]} />
      </mesh>

      {/* Taller dark bronze vertical railing posts & perimeter glass panel ring */}
      {railingPostPts.map((pt, i) => (
        <mesh key={i} position={[pt.x, 0.78, pt.y]} material={mats.darkPost}>
          <boxGeometry args={[0.13, 1.44, 0.13]} />
        </mesh>
      ))}
      {/* West curved bay cozy terrace dining nook / lounge seating so zero empty floor remains */}
      <group position={[-9.2, 0.12, 0.6]}>
        <mesh position={[0, 0.02, 0]} receiveShadow material={mats.rug}>
          <cylinderGeometry args={[1.65, 1.65, 0.03, 28]} />
        </mesh>
        <mesh position={[0, 0.42, 0]} material={mats.walnut} castShadow>
          <cylinderGeometry args={[0.68, 0.6, 0.08, 22]} />
        </mesh>
        <mesh position={[0, 0.2, 0]} material={mats.darkPost}>
          <cylinderGeometry args={[0.14, 0.2, 0.36, 12]} />
        </mesh>
        {[-0.98, 0.98].map((ox) => (
          <mesh key={ox} position={[ox, 0.28, 0]} material={mats.creamFabric} castShadow>
            <cylinderGeometry args={[0.38, 0.32, 0.42, 16]} />
          </mesh>
        ))}
        <Plant pos={[-0.6, 0, 2.25]} scale={0.9} />
        <Plant pos={[-0.6, 0, -2.25]} scale={0.9} />
      </group>

      {/* --- FULL PARTITION WALLS WITH REAL DOORWAY OPENINGS --- */}
      {/* North rear corridor spine */}
      <Wall pos={[-1.4, wallH * 0.5, -5.0]} size={[11.8, wallH, 0.24]} />
      {/* West master bedroom dividing wall WITH doorway gap near center */}
      <Wall pos={[-2.1, wallH * 0.5, -3.55]} size={[0.22, wallH, 2.7]} />
      <Wall pos={[-2.1, wallH * 0.5, -0.35]} size={[0.22, wallH, 1.4]} />
      {/* Master / Spa bath horizontal divider WITH doorway gap */}
      <Wall pos={[-5.4, wallH * 0.5, 0.45]} size={[3.6, wallH, 0.22]} />
      <Wall pos={[-2.5, wallH * 0.5, 0.45]} size={[0.8, wallH, 0.22]} />
      {/* Kitchen / Guest divider WITH doorway gap */}
      <Wall pos={[0.8, wallH * 0.5, -3.65]} size={[0.22, wallH, 2.5]} />
      <Wall pos={[0.8, wallH * 0.5, -0.55]} size={[0.22, wallH, 1.2]} />
      {/* East suite wall enclosing interior from terrace WITH sliding door opening */}
      <Wall pos={[5.25, wallH * 0.5, -3.1]} size={[0.22, wallH, 3.6]} />
      <Wall pos={[5.25, wallH * 0.5, 2.6]} size={[0.22, wallH, 2.8]} />
      {/* Guest suite south divider */}
      <Wall pos={[3.1, wallH * 0.5, 0.4]} size={[4.2, wallH, 0.22]} />

      {/* Center fluted walnut + backlit onyx living core feature wall */}
      <mesh position={[-0.65, 1.0, -4.82]} material={mats.flutedWall} castShadow>
        <boxGeometry args={[2.7, 1.9, 0.22]} />
      </mesh>
      <mesh position={[-0.65, 1.08, -4.7]} material={mats.onyxGlow}>
        <boxGeometry args={[1.95, 1.2, 0.08]} />
      </mesh>

      {/* Sheer warm linen drapes anchored against partition wall ends (no floating mid-air panels) */}
      <Curtain pos={[-2.1, 1.02, -1.3]} rotY={Math.PI / 2} />
      <Curtain pos={[5.25, 1.02, -1.0]} rotY={Math.PI / 2} />
      <Curtain pos={[5.25, 1.02, 1.05]} rotY={Math.PI / 2} />

      {/* --- 01 LIVING ROOM / GRAND SALON (Front center, generous round sofa!) --- */}
      <group position={[0.45, 0.12, 2.95]}>
        <mesh position={[0, 0.02, 0]} receiveShadow material={mats.rug}>
          <cylinderGeometry args={[2.95, 2.95, 0.04, 40]} />
        </mesh>

        {/* Full round curved bouclé sofa wrapping the fire table */}
        <group position={[0, 0, -0.05]}>
          {sofaSegs.map((a, idx) => {
            const r = 2.15;
            const x = Math.sin(a) * r;
            const z = Math.cos(a) * r;
            return (
              <group key={idx} position={[x, 0, z]} rotation={[0, a, 0]}>
                <mesh position={[0, 0.28, 0]} material={mats.creamFabric} castShadow>
                  <boxGeometry args={[0.72, 0.42, 0.88]} />
                </mesh>
                <mesh position={[0, 0.58, 0.34]} material={mats.creamFabric} castShadow>
                  <boxGeometry args={[0.72, 0.46, 0.22]} />
                </mesh>
                {(idx === 1 || idx === 3 || idx === 5) && (
                  <mesh position={[0, 0.54, 0.16]} rotation={[0.14, 0, 0.1]} material={mats.orangeAccent}>
                    <boxGeometry args={[0.4, 0.28, 0.16]} />
                  </mesh>
                )}
              </group>
            );
          })}
        </group>

        {/* Round stone fire coffee table with glass ring */}
        <mesh position={[0, 0.26, -0.15]} material={mats.darkPost} castShadow>
          <cylinderGeometry args={[0.84, 0.7, 0.44, 28]} />
        </mesh>
        <mesh position={[0, 0.49, -0.15]} material={mats.fireGlow}>
          <cylinderGeometry args={[0.26, 0.26, 0.06, 18]} />
        </mesh>
        <mesh position={[0, 0.58, -0.15]} rotation={[Math.PI / 2, 0, 0]} material={mats.glassPane}>
          <torusGeometry args={[0.38, 0.032, 8, 24]} />
        </mesh>

        {/* Accent orange lounge chair & brass floor lamp */}
        <group position={[2.25, 0, -1.05]} rotation={[0, -0.95, 0]}>
          <mesh position={[0, 0.28, 0]} material={mats.orangeAccent} castShadow>
            <cylinderGeometry args={[0.48, 0.4, 0.42, 22]} />
          </mesh>
          <mesh position={[0, 0.56, 0.24]} material={mats.orangeAccent}>
            <boxGeometry args={[0.72, 0.38, 0.2]} />
          </mesh>
        </group>
        <FloorLamp pos={[-2.45, 0, -0.65]} />
      </group>

      {/* --- 02 MASTER BEDROOM / PRIVATE SUITE (West curved wing filled out to glass!) --- */}
      <group position={[-5.25, 0.12, -2.2]}>
        <mesh position={[0, 0.02, 0]} material={mats.rug}>
          <boxGeometry args={[3.9, 0.03, 3.2]} />
        </mesh>
        {/* King platform bed */}
        <mesh position={[0, 0.2, -0.35]} material={mats.walnut} castShadow>
          <boxGeometry args={[2.35, 0.24, 2.4]} />
        </mesh>
        <mesh position={[0, 0.4, -0.35]} material={mats.creamFabric} castShadow>
          <boxGeometry args={[2.12, 0.26, 2.18]} />
        </mesh>
        <mesh position={[0, 0.55, 0.32]} material={mats.orangeAccent}>
          <boxGeometry args={[2.14, 0.06, 0.7]} />
        </mesh>
        {[-0.52, 0.52].map((px) => (
          <group key={px}>
            <mesh position={[px, 0.62, -1.12]} material={mats.creamFabric}>
              <boxGeometry args={[0.76, 0.22, 0.32]} />
            </mesh>
            <mesh position={[px, 0.58, -0.84]} material={mats.emeraldAccent}>
              <boxGeometry args={[0.48, 0.18, 0.22]} />
            </mesh>
          </group>
        ))}
        {/* Backlit golden onyx headboard wall */}
        <mesh position={[0, 0.96, -1.56]} material={mats.onyxGlow}>
          <boxGeometry args={[2.95, 1.45, 0.14]} />
        </mesh>
        {/* Emerald end bench */}
        <mesh position={[0, 0.28, 1.1]} material={mats.emeraldAccent} castShadow>
          <boxGeometry args={[1.75, 0.32, 0.44]} />
        </mesh>
        {/* Nightstands with glowing bedside globe lamps */}
        {[-1.45, 1.45].map((nx) => (
          <group key={nx} position={[nx, 0, -1.15]}>
            <mesh position={[0, 0.24, 0]} material={mats.walnut} castShadow>
              <boxGeometry args={[0.48, 0.44, 0.42]} />
            </mesh>
            <mesh position={[0, 0.58, 0]} material={mats.lampGlow}>
              <sphereGeometry args={[0.12, 12, 10]} />
            </mesh>
          </group>
        ))}
        {/* Reading armchair & floor lamp in curved west bay */}
        <mesh position={[-2.9, 0.3, 0.4]} rotation={[0, 0.8, 0]} material={mats.creamFabric} castShadow>
          <cylinderGeometry args={[0.52, 0.44, 0.46, 20]} />
        </mesh>
        <FloorLamp pos={[-3.45, 0, -0.5]} />
        <Plant pos={[-2.85, 0, -1.8]} scale={0.95} />
      </group>

      {/* --- 03 KITCHEN & DINING (Center north) --- */}
      <group position={[-0.65, 0.12, -2.1]}>
        <mesh position={[0, 0.44, 0.95]} material={mats.flutedWall} castShadow>
          <boxGeometry args={[2.25, 0.84, 0.9]} />
        </mesh>
        <mesh position={[0, 0.88, 0.95]} material={mats.whiteCeramic}>
          <boxGeometry args={[2.36, 0.06, 0.98]} />
        </mesh>
        <mesh position={[0, 0.42, -0.95]} material={isPenthouse ? mats.whiteCeramic : mats.walnut} castShadow>
          <boxGeometry args={[2.45, 0.1, 1.2]} />
        </mesh>
        <mesh position={[0, 0.62, -0.95]} material={mats.gold}>
          <cylinderGeometry args={[0.12, 0.1, 0.24, 12]} />
        </mesh>
        {[-0.86, 0, 0.86].map((cx) => (
          <group key={cx}>
            <mesh position={[cx, 0.26, -1.72]} material={mats.orangeAccent}>
              <boxGeometry args={[0.42, 0.44, 0.42]} />
            </mesh>
            <mesh position={[cx, 0.26, -0.18]} material={mats.orangeAccent}>
              <boxGeometry args={[0.42, 0.44, 0.42]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* --- 04 GUEST SUITE (East north interior) --- */}
      <group position={[3.0, 0.12, -2.2]}>
        <mesh position={[0, 0.02, 0]} material={mats.rug}>
          <boxGeometry args={[3.2, 0.03, 2.8]} />
        </mesh>
        <mesh position={[0, 0.2, -0.35]} material={mats.walnut} castShadow>
          <boxGeometry args={[2.05, 0.22, 2.12]} />
        </mesh>
        <mesh position={[0, 0.38, -0.35]} material={mats.creamFabric} castShadow>
          <boxGeometry args={[1.86, 0.24, 1.94]} />
        </mesh>
        <mesh position={[0, 0.52, 0.28]} material={mats.orangeAccent}>
          <boxGeometry args={[1.88, 0.05, 0.58]} />
        </mesh>
        <mesh position={[0, 0.78, -1.42]} material={mats.flutedWall}>
          <boxGeometry args={[2.5, 1.2, 0.14]} />
        </mesh>
        <mesh position={[0, 0.24, 0.96]} material={mats.orangeAccent}>
          <boxGeometry args={[1.45, 0.34, 0.38]} />
        </mesh>
        <FloorLamp pos={[1.45, 0, -1.1]} />
      </group>

      {/* --- 05 SPA BATH (West front curved wing filled cleanly!) --- */}
      <group position={[-4.8, 0.12, 2.55]}>
        {/* Sculpted oval freestanding soaking tub by the curved glass */}
        <mesh position={[-1.45, 0.34, 0.55]} scale={[1.0, 1.0, 1.4]} material={mats.whiteCeramic} castShadow>
          <cylinderGeometry args={[0.58, 0.46, 0.62, 24]} />
        </mesh>
        <mesh position={[-2.2, 0.55, 0.55]} material={mats.gold}>
          <cylinderGeometry args={[0.025, 0.03, 1.05, 8]} />
        </mesh>
        {/* Frameless glass shower enclosure */}
        <mesh position={[-2.2, 0.92, -1.0]} material={mats.glassPane}>
          <boxGeometry args={[0.06, 1.75, 1.7]} />
        </mesh>
        {/* Floating fluted walnut double vanity */}
        <mesh position={[0.45, 0.42, -1.45]} material={mats.flutedWall} castShadow>
          <boxGeometry args={[2.45, 0.46, 0.58]} />
        </mesh>
        <mesh position={[0.45, 0.67, -1.45]} material={mats.whiteCeramic}>
          <boxGeometry args={[2.52, 0.05, 0.62]} />
        </mesh>
        {[-0.28, 1.18].map((vx) => (
          <group key={vx} position={[vx, 0.78, -1.45]}>
            <mesh material={mats.whiteCeramic}>
              <cylinderGeometry args={[0.25, 0.19, 0.15, 18]} />
            </mesh>
            <mesh position={[0, 0.14, -0.18]} material={mats.gold}>
              <cylinderGeometry args={[0.022, 0.022, 0.18, 8]} />
            </mesh>
          </group>
        ))}
        <Plant pos={[-3.35, 0, -0.25]} scale={0.85} />
      </group>

      {/* --- EAST CURVED TERRACE (Pool/Jacuzzi on PH 20, Circular Fire Lounge on 14B + outdoor chairs!) --- */}
      <group position={[halfStraight + 0.85, 0.12, 0]}>
        {isPenthouse ? (
          <group position={[0.25, 0, -0.2]}>
            {/* Round turquoise mosaic jacuzzi pool */}
            <mesh position={[0, 0.34, 0]} material={mats.whiteCeramic} castShadow receiveShadow>
              <cylinderGeometry args={[2.75, 2.85, 0.68, 36]} />
            </mesh>
            <mesh position={[0, 0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[2.36, 36]} />
              <primitive object={mats.poolTileMat} ref={poolMatRef} attach="material" />
            </mesh>
            <mesh ref={rippleRef} position={[0, 0.73, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.9, 1.05, 32]} />
              <meshBasicMaterial color="#dcf8ff" transparent opacity={0.42} depthWrite={false} />
            </mesh>
            <mesh position={[0, 0.73, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.whiteCeramic}>
              <torusGeometry args={[2.52, 0.2, 12, 40]} />
            </mesh>
            {/* Outdoor lounge chairs with rolled towels */}
            {[-3.25, 3.25].map((lz) => (
              <group key={lz} position={[-1.1, 0, lz]} rotation={[0, lz > 0 ? -0.35 : 0.35, 0]}>
                <mesh position={[0, 0.22, 0]} material={mats.creamFabric} castShadow>
                  <boxGeometry args={[1.75, 0.26, 0.72]} />
                </mesh>
                <mesh position={[-0.5, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.orangeAccent}>
                  <cylinderGeometry args={[0.1, 0.1, 0.44, 10]} />
                </mesh>
              </group>
            ))}
          </group>
        ) : (
          <group position={[0.45, 0, 0]}>
            {/* Large circular sunken lounge + fire pit */}
            <mesh position={[0, 0.14, 0]} material={mats.creamFabric} castShadow>
              <cylinderGeometry args={[2.55, 2.55, 0.26, 36]} />
            </mesh>
            <mesh position={[0, 0.38, 0]} material={mats.darkPost}>
              <cylinderGeometry args={[1.45, 1.45, 0.28, 32]} />
            </mesh>
            <mesh position={[0, 0.54, 0]} material={mats.fireGlow}>
              <cylinderGeometry args={[0.38, 0.38, 0.08, 18]} />
            </mesh>
            {[0.8, 2.1, 3.6, 5.1].map((a, idx) => (
              <mesh
                key={idx}
                position={[Math.cos(a) * 2.05, 0.36, Math.sin(a) * 2.05]}
                rotation={[0, -a, 0]}
                material={idx % 2 === 0 ? mats.orangeAccent : mats.emeraldAccent}
              >
                <boxGeometry args={[0.32, 0.24, 0.42]} />
              </mesh>
            ))}
            {/* Outdoor chairs & round side table on north side of terrace */}
            {[-0.85, 0.85].map((ox) => (
              <mesh key={ox} position={[ox, 0.26, -3.55]} material={mats.creamFabric} castShadow>
                <cylinderGeometry args={[0.42, 0.36, 0.4, 16]} />
              </mesh>
            ))}
            <mesh position={[0, 0.28, -3.55]} material={mats.gold}>
              <cylinderGeometry args={[0.32, 0.28, 0.42, 16]} />
            </mesh>
          </group>
        )}

        <Plant pos={[-0.6, 0, 4.15]} scale={1.05} />
        <Plant pos={[-0.6, 0, -4.15]} scale={1.05} />
      </group>

      <pointLight position={[0, 3.8, 2.4]} intensity={18} distance={20} color="#ffdfb0" />
      <pointLight position={[-4.5, 3.6, -2.0]} intensity={14} distance={16} color="#ffe3bc" />

      {/* Round 3 compact solid dark/cream dots (01..05) anchored directly onto real 3D room surfaces for EVERY apartment */}
      {!bookingOpen &&
        unit.rooms.map((room) => {
          const coords = isPenthouse
            ? ({
                '01': [0.45, 1.4, 2.95],
                '02': [halfStraight + 1.1, 1.45, -0.2],
                '03': [-0.65, 1.4, -2.1],
                '04': [-5.25, 1.4, -2.2],
              } as Record<string, [number, number, number]>)
            : ({
                '01': [0.45, 1.4, 2.95],
                '02': [-5.25, 1.4, -2.2],
                '03': [-0.65, 1.4, -2.1],
                '04': [3.0, 1.4, -2.2],
                '05': [-4.45, 1.4, 2.35],
              } as Record<string, [number, number, number]>);
          const pos: [number, number, number] = coords[room.number] ?? [0, 1.4, 1.5];
          const isHighlighted = hoveredRoomId === room.id;
          return (
            <Html key={room.id} position={pos} center style={{ pointerEvents: 'auto' }}>
              <HotspotPin
                variant="dot"
                number={room.number}
                label={room.name}
                isActive={isHighlighted}
                isHighlighted={isHighlighted}
                onClick={() => enterRoom(room.id)}
                onHoverChange={(h) => setHoveredRoom(h ? room.id : null)}
              />
            </Html>
          );
        })}
    </group>
  );
}

/**
 * Detailed neighboring tower roof replacing the flat dark-blue slab!
 * Renders a cream/teak rooftop terrace, glass railing with dark posts,
 * sun loungers, planters, AND a rectangular turquoise pool for Penthouse view (matching reference 05_39s!).
 */
export function NeighborRoofDeck({
  halfStraight,
  radius,
  showPool,
}: {
  halfStraight: number;
  radius: number;
  showPool: boolean;
}) {
  const { deckGeo, postPts } = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(createStadiumShape(halfStraight, radius, 1.0), {
      depth: 0.14,
      bevelEnabled: false,
      curveSegments: 28,
    });
    geo.rotateX(Math.PI / 2);
    const contour = createStadiumShape(halfStraight, radius, 1.25);
    return { deckGeo: geo, postPts: contour.getSpacedPoints(22).slice(0, -1) };
  }, [halfStraight, radius]);

  const woodTex = useMemo(() => getWoodTexture(), []);
  const poolTileTex = useMemo(() => getPoolTileTexture(), []);
  const leafTex = useMemo(() => getLeafSprayTexture(), []);

  return (
    <group position={[0, 0.36, 0]} name="neighbor-detailed-roof">
      {/* Warm teak & stone rooftop deck */}
      <mesh geometry={deckGeo} position={[0, 0.12, 0]} receiveShadow>
        <meshStandardMaterial map={woodTex} color="#cbb394" roughness={0.72} />
      </mesh>
      {/* Cream architectural parapet / mechanical core on rear-east side */}
      <mesh position={[3.8, 0.25, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.28, 7.2]} />
        <meshStandardMaterial color="#F1E9DA" roughness={0.55} />
      </mesh>
      {/* Dark balcony railing posts all around */}
      {postPts.map((pt, i) => (
        <mesh key={i} position={[pt.x, 0.6, pt.y]}>
          <boxGeometry args={[0.12, 1.08, 0.12]} />
          <meshStandardMaterial color="#2b241d" roughness={0.45} metalness={0.65} />
        </mesh>
      ))}
      {showPool ? (
        /* Rectangular glowing turquoise pool placed directly on the VISIBLE west roof terrace beside PH 20 (matches 05_39s!) */
        <group position={[-3.4, 0.14, 0.25]}>
          {/* Crisp travertine coping rim */}
          <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.2, 0.48, 8.0]} />
            <meshStandardMaterial color="#F7F3EB" roughness={0.28} />
          </mesh>
          {/* Bright turquoise mosaic pool water */}
          <mesh position={[0, 0.51, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[4.4, 7.2]} />
            <meshStandardMaterial
              map={poolTileTex}
              color="#2FA7B8"
              emissive="#1a8da0"
              emissiveIntensity={0.52}
              roughness={0.18}
              metalness={0.08}
            />
          </mesh>
          {/* Subtle inner pool entry step */}
          <mesh position={[-1.95, 0.515, 2.75]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.6, 1.65]} />
            <meshStandardMaterial color="#72d3e0" emissive="#2FA7B8" emissiveIntensity={0.35} roughness={0.2} />
          </mesh>
          {/* Sleek loungers along the west rim of the pool */}
          {[-2.3, 0, 2.3].map((lz) => (
            <group key={lz} position={[-3.55, 0.18, lz]}>
              <mesh castShadow>
                <boxGeometry args={[0.85, 0.22, 1.65]} />
                <meshStandardMaterial color="#f5f0e7" roughness={0.86} />
              </mesh>
              <mesh position={[0, 0.14, -0.52]}>
                <boxGeometry args={[0.66, 0.08, 0.36]} />
                <meshStandardMaterial color="#d06c34" roughness={0.78} />
              </mesh>
            </group>
          ))}
        </group>
      ) : (
        /* Skylight & rooftop lounge pavilion on non-penthouse cutaway */
        <group position={[-4.2, 0.16, 0]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[4.8, 0.65, 5.2]} />
            <meshPhysicalMaterial color="#a6cfe4" roughness={0.14} metalness={0.35} />
          </mesh>
        </group>
      )}
      {/* Rooftop shrub planters using alpha-cutout leaf spray cards */}
      {[
        [-8.1, -3.4],
        [-8.1, 3.4],
        [6.4, 0],
      ].map(([px, pz], i) => (
        <group key={i} position={[px, 0.32, pz]}>
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[1.35, 0.42, 1.35]} />
            <meshStandardMaterial color="#dfd6c7" roughness={0.62} />
          </mesh>
          {[0, 1.05, 2.1].map((ry, j) => (
            <mesh key={j} position={[0, 0.92, 0]} rotation={[0.14, ry, 0]}>
              <planeGeometry args={[1.65, 1.65]} />
              <meshStandardMaterial
                map={leafTex}
                color="#ffffff"
                alphaTest={0.35}
                side={THREE.DoubleSide}
                roughness={0.86}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
