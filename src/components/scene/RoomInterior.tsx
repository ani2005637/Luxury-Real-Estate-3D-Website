import { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { ASSET_MANIFEST, type PanoramaEntry } from '../../config/assets';
import { getUnitById, type RoomData } from '../../config/site';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useAppStore } from '../../store/useAppStore';
import { createTimeOfDayState, sampleTimeOfDay } from '../../utils/timeOfDay';
import { HotspotPin } from '../ui/HotspotPin';

interface LookControlsProps {
  room: RoomData;
  mode: 'equirect' | 'wide';
}

/**
 * Bulletproof drag-to-look & wheel-zoom controller centered strictly at (0, 0, 0).
 * Eliminates any possibility of clipping into walls or seeing blank wedges.
 */
function PanoramaLookControls({ room, mode }: LookControlsProps) {
  const { camera, gl, size } = useThree();
  const reducedMotion = useReducedMotion();
  const setRoomHeadingDeg = useAppStore((s) => s.setRoomHeadingDeg);

  const isPortrait = size.height > size.width;
  const maxYaw = mode === 'equirect' ? Infinity : isPortrait ? 0.85 : 0.34;
  const maxPitch = mode === 'equirect' ? 0.72 : 0.14;
  const defaultFov = mode === 'equirect' ? 62 : isPortrait ? 58 : 50;

  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const targetYawRef = useRef(0);
  const targetPitchRef = useRef(0);
  const draggingRef = useRef(false);
  const lastPtrRef = useRef({ x: 0, y: 0 });
  const lastDegRef = useRef(-1);
  const eulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));

  useEffect(() => {
    gl.setRenderTarget(null);
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(camera.rotation);
    gsap.killTweensOf(camera);
    camera.up.set(0, 1, 0);
    camera.position.set(0, 0, 0);
    camera.rotation.set(0, 0, 0);

    const pCam = camera as THREE.PerspectiveCamera;
    if (reducedMotion) {
      pCam.fov = defaultFov;
      pCam.updateProjectionMatrix();
    } else {
      // Subtle cinematic zoom-in arrival when switching rooms
      pCam.fov = Math.min(72, defaultFov + 7);
      pCam.updateProjectionMatrix();
      gsap.to(pCam, {
        fov: defaultFov,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => pCam.updateProjectionMatrix(),
      });
    }

    yawRef.current = 0;
    pitchRef.current = 0;
    targetYawRef.current = 0;
    targetPitchRef.current = 0;
  }, [room.id, camera, gl, defaultFov, reducedMotion]);

  useEffect(() => {
    const dom = gl.domElement;

    const onDown = (e: PointerEvent) => {
      draggingRef.current = true;
      lastPtrRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPtrRef.current.x;
      const dy = e.clientY - lastPtrRef.current.y;
      lastPtrRef.current = { x: e.clientX, y: e.clientY };

      const nextYaw = targetYawRef.current + dx * 0.0038;
      targetYawRef.current =
        mode === 'equirect' ? nextYaw : THREE.MathUtils.clamp(nextYaw, -maxYaw, maxYaw);

      targetPitchRef.current = THREE.MathUtils.clamp(
        targetPitchRef.current - dy * 0.0028,
        -maxPitch,
        maxPitch
      );
    };
    const onUp = () => {
      draggingRef.current = false;
    };
    const onWheel = (e: WheelEvent) => {
      const pCam = camera as THREE.PerspectiveCamera;
      pCam.fov = THREE.MathUtils.clamp(
        pCam.fov + e.deltaY * 0.025,
        mode === 'equirect' ? 40 : 30,
        mode === 'equirect' ? 76 : isPortrait ? 60 : 54
      );
      pCam.updateProjectionMatrix();
    };

    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    dom.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl, camera, mode, maxYaw, maxPitch, isPortrait]);

  useFrame((_, delta) => {
    // Guarantee camera stays strictly locked at origin inside the panorama
    camera.position.set(0, 0, 0);

    const k = Math.min(1, delta * 9);
    yawRef.current = THREE.MathUtils.lerp(yawRef.current, targetYawRef.current, k);
    pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, targetPitchRef.current, k);

    eulerRef.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(eulerRef.current);

    const deg = (((-yawRef.current * 180) / Math.PI) % 360 + 360) % 360;
    const rounded = Math.round(deg) % 360;
    if (rounded !== lastDegRef.current) {
      lastDegRef.current = rounded;
      setRoomHeadingDeg(rounded);
    }
  });

  return null;
}

const textureCache = new Map<string, THREE.Texture>();

function usePanoramaTexture(entry: PanoramaEntry | null): THREE.Texture | null {
  const [tex, setTex] = useState<THREE.Texture | null>(
    entry ? textureCache.get(entry.url) ?? null : null
  );

  useEffect(() => {
    if (!entry) {
      setTex(null);
      return;
    }
    const cached = textureCache.get(entry.url);
    if (cached) {
      setTex(cached);
      return;
    }
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.load(entry.url, (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.minFilter = THREE.LinearFilter;
      loaded.magFilter = THREE.LinearFilter;
      loaded.anisotropy = 8;
      loaded.needsUpdate = true;
      textureCache.set(entry.url, loaded);
      if (!cancelled) setTex(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [entry?.url]);

  return tex;
}

/**
 * Curved panoramic display for 16:9 architectural renders OR full 360° equirectangular sphere.
 * Always centered at (0, 0, 0) with camera at (0, 0, 0) for zero clipping or seams.
 */
function PhotorealPanoramaSurface({ entry }: { entry: PanoramaEntry }) {
  const tex = usePanoramaTexture(entry);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const todRef = useRef(createTimeOfDayState());
  const tintRef = useRef(new THREE.Color('#ffffff'));
  const dayCol = useRef(new THREE.Color('#ffffff'));
  const duskCol = useRef(new THREE.Color('#fff0df'));
  const nightCol = useRef(new THREE.Color('#dcd0c2'));

  // Subtle editorial color-temperature grading syncing room ambience cleanly with time-of-day
  useFrame(() => {
    if (!matRef.current) return;
    const tod = sampleTimeOfDay(useAppStore.getState().timeOfDay, todRef.current);
    const n = tod.nightFactor;
    if (n < 0.45) {
      tintRef.current.copy(dayCol.current).lerp(duskCol.current, n / 0.45);
    } else {
      tintRef.current.copy(duskCol.current).lerp(nightCol.current, (n - 0.45) / 0.55);
    }
    matRef.current.color.copy(tintRef.current);
  });

  if (!tex) {
    return (
      <mesh>
        <sphereGeometry args={[30, 16, 12]} />
        <meshBasicMaterial color="#17130f" side={THREE.DoubleSide} />
      </mesh>
    );
  }

  if (entry.mode === 'equirect') {
    return (
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[42, 64, 40]} />
        <meshBasicMaterial ref={matRef} map={tex} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    );
  }

  // Curved horizontal IMAX-style arc spanning 140° facing -Z, exact 16:9 proportions
  const radius = 14;
  const thetaLength = 2.44; // ~140° horizontal sweep
  const arcWidth = radius * thetaLength;
  const height = arcWidth * (9 / 16);
  const thetaStart = Math.PI - thetaLength / 2;

  return (
    <mesh scale={[-1, 1, 1]}>
      <cylinderGeometry
        args={[radius, radius, height, 72, 1, true, thetaStart, thetaLength]}
      />
      <meshBasicMaterial ref={matRef} map={tex} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

export function RoomInterior() {
  const viewMode = useAppStore((s) => s.viewMode);
  const bookingOpen = useAppStore((s) => s.bookingOpen);
  const selectedFloorId = useAppStore((s) => s.selectedFloorId);
  const activeRoomId = useAppStore((s) => s.activeRoomId);
  const enterRoom = useAppStore((s) => s.enterRoom);

  if (viewMode !== 'room') return null;

  const unit = getUnitById(selectedFloorId);
  const room = unit.rooms.find((r) => r.id === activeRoomId) ?? unit.rooms[0];

  // Resolve unique room render first, then fall back cleanly by room type across all floors (16A, 15B, 12A, 11B, 09A, 06B, PH19)
  const fallbackByType = (): PanoramaEntry => {
    const id = room.id.toLowerCase();
    if (id.endsWith('-sky-spa')) return { url: '/assets/preview-ph20.jpg', mode: 'wide' };
    if (id.endsWith('-grand-salon')) return { url: '/assets/pano-ph20-grand-salon.jpg', mode: 'wide' };
    if (id.endsWith('-dining')) return { url: '/assets/pano-ph20-dining.jpg', mode: 'wide' };
    if (id.endsWith('-suite')) return { url: '/assets/pano-ph20-suite.jpg', mode: 'wide' };
    if (id.endsWith('-master')) return { url: '/assets/pano-14b-master.jpg', mode: 'wide' };
    if (id.endsWith('-kitchen')) return { url: '/assets/pano-14b-kitchen.jpg', mode: 'wide' };
    if (id.endsWith('-guest')) return { url: '/assets/pano-14b-guest.jpg', mode: 'wide' };
    if (id.endsWith('-spa')) return { url: '/assets/pano-14b-spa.jpg', mode: 'wide' };
    return { url: '/assets/pano-14b-living.jpg', mode: 'wide' };
  };

  const entry: PanoramaEntry = ASSET_MANIFEST.panoramas[room.id] ?? fallbackByType();

  return (
    <group name={`room-tour-${room.id}`}>
      <color attach="background" args={['#17130f']} />
      <PanoramaLookControls room={room} mode={entry.mode} />
      <PhotorealPanoramaSurface entry={entry} />

      {/* Compact Round 3 numbered room dots linking to adjacent rooms */}
      {!bookingOpen &&
        room.hotspots.map((hs, idx) => {
          const targetRoom = unit.rooms.find((r) => r.id === hs.targetRoomId);
          const num = targetRoom?.number ?? String(idx + 2).padStart(2, '0');
          const total = room.hotspots.length;
          const xSpread = total === 1 ? 0 : (idx / (total - 1) - 0.5) * 5.2;
          const yOffset = -0.05 + (idx % 2) * 0.3;
          return (
            <Html key={hs.id} position={[xSpread, yOffset, -8.5]} center style={{ pointerEvents: 'auto' }}>
              <HotspotPin
                variant="room"
                number={num}
                label={hs.label}
                onClick={() => enterRoom(hs.targetRoomId)}
              />
            </Html>
          );
        })}
    </group>
  );
}
