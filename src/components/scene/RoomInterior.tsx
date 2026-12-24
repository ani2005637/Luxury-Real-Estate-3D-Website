import { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { ASSET_MANIFEST, type PanoramaEntry } from '../../config/assets';
import { getUnitById, type RoomData } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';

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

  useEffect(() => {
    gl.setRenderTarget(null);
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(camera.rotation);
    camera.up.set(0, 1, 0);
    camera.position.set(0, 0, 0);
    camera.rotation.set(0, 0, 0);
    const pCam = camera as THREE.PerspectiveCamera;
    pCam.fov = defaultFov;
    pCam.updateProjectionMatrix();

    yawRef.current = 0;
    pitchRef.current = 0;
    targetYawRef.current = 0;
    targetPitchRef.current = 0;
  }, [room.id, camera, gl, defaultFov]);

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

    const euler = new THREE.Euler(pitchRef.current, yawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);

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
        <meshBasicMaterial map={tex} side={THREE.DoubleSide} toneMapped={false} />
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
      <meshBasicMaterial map={tex} side={THREE.DoubleSide} toneMapped={false} />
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

  const entry: PanoramaEntry = ASSET_MANIFEST.panoramas[room.id] ?? {
    url: '/assets/pano-14b-living.jpg',
    mode: 'wide',
  };

  return (
    <group name={`room-tour-${room.id}`}>
      <color attach="background" args={['#17130f']} />
      <PanoramaLookControls room={room} mode={entry.mode} />
      <PhotorealPanoramaSurface entry={entry} />

      {/* Clickable 3D navigation hotspot pills projected smoothly inside the room */}
      {!bookingOpen &&
        room.hotspots.map((hs, idx) => {
          const total = room.hotspots.length;
          const xSpread = total === 1 ? 0 : (idx / (total - 1) - 0.5) * 6.2;
          const yOffset = -0.35 + (idx % 2) * 0.25;
          return (
            <Html key={hs.id} position={[xSpread, yOffset, -8.5]} center style={{ pointerEvents: 'auto' }}>
              <button
                type="button"
                onClick={() => enterRoom(hs.targetRoomId)}
                className="glass-panel group flex select-none items-center gap-2 whitespace-nowrap rounded-full border border-[#F2EDE3]/35 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.04em] text-[#F2EDE3] shadow-xl transition-all hover:scale-105 hover:border-[#C19A45] hover:bg-[#14213D]/95"
              >
                <span className="h-2 w-2 rounded-full bg-[#C19A45] shadow-[0_0_8px_rgba(193,154,69,0.9)]" />
                <span>{hs.label}</span>
              </button>
            </Html>
          );
        })}
    </group>
  );
}
