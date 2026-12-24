import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import gsap from 'gsap';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { ARRIVAL_SPOTS, getUnitById } from '../../config/site';
import { useAppStore } from '../../store/useAppStore';
import { FLOOR_HEIGHT, NORTH_TOWER, PODIUM_HEIGHT, SOUTH_TOWER } from './Tower';

export const DEFAULT_DESKTOP_CAM: [number, number, number] = [48, 42, 148];
export const DEFAULT_MOBILE_CAM: [number, number, number] = [28, 44, 168];
export const DEFAULT_TARGET: [number, number, number] = [-0.5, 30, 8];

export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const viewMode = useAppStore((s) => s.viewMode);
  const selectedFloorId = useAppStore((s) => s.selectedFloorId);
  const arrivalSpot = useAppStore((s) => s.arrivalSpot);
  const resetSignal = useAppStore((s) => s.resetSignal);
  const initialSetRef = useRef(false);

  const flyTo = (
    pos: [number, number, number],
    target: [number, number, number],
    duration = 1.25
  ) => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(ctrl.target);

    gsap.to(camera.position, {
      x: pos[0],
      y: pos[1],
      z: pos[2],
      duration,
      ease: 'power3.inOut',
    });
    gsap.to(ctrl.target, {
      x: target[0],
      y: target[1],
      z: target[2],
      duration,
      ease: 'power3.inOut',
      onUpdate: () => ctrl.update(),
    });
  };

  // Kill any running camera GSAP tween on unmount so room tour always starts cleanly
  useEffect(() => {
    return () => {
      gsap.killTweensOf(camera.position);
      if (controlsRef.current) {
        gsap.killTweensOf(controlsRef.current.target);
      }
    };
  }, [camera]);

  // Set responsive initial framing once when starting in exterior view
  useEffect(() => {
    if (initialSetRef.current) return;
    initialSetRef.current = true;
    if (viewMode === 'cutaway') return;
    const isMobile = size.width < 640;
    const pos = isMobile ? DEFAULT_MOBILE_CAM : DEFAULT_DESKTOP_CAM;
    camera.position.set(pos[0], pos[1], pos[2]);
    if (controlsRef.current) {
      controlsRef.current.target.set(DEFAULT_TARGET[0], DEFAULT_TARGET[1], DEFAULT_TARGET[2]);
      controlsRef.current.update();
    }
  }, [camera, size.width, viewMode]);

  // Smooth home reset when returning to exterior
  useEffect(() => {
    if (resetSignal === 0) return;
    const isMobile = size.width < 640;
    flyTo(isMobile ? DEFAULT_MOBILE_CAM : DEFAULT_DESKTOP_CAM, DEFAULT_TARGET, 1.15);
  }, [resetSignal, size.width]);

  // Fly to angled top-down floor cutaway when selecting a floor
  useEffect(() => {
    if (viewMode !== 'cutaway') return;
    const unit = getUnitById(selectedFloorId);
    const tower = unit.tower === 'north' ? NORTH_TOWER : SOUTH_TOWER;
    const floorY = PODIUM_HEIGHT + (unit.level - 1) * FLOOR_HEIGHT + 0.5;
    const isMobile = size.width < 640;

    if (isMobile) {
      // Closer framing so the furnished floorplate fills ~70% horizontally above the bottom sheet
      flyTo(
        [tower.position[0] + 0.8, floorY + 43, tower.position[2] + 34],
        [tower.position[0] + 0.6, floorY - 1.2, tower.position[2] + 2.8],
        1.35
      );
    } else {
      // Closer framing so the floorplate fills ~70% of desktop screen right of FloorDetailCard
      flyTo(
        [tower.position[0] + 4.5, floorY + 25.5, tower.position[2] + 22.5],
        [tower.position[0] - 3.6, floorY + 0.4, tower.position[2] + 0.1],
        1.35
      );
    }
  }, [viewMode, selectedFloorId, size.width]);

  // Fly to curated ground-level arrival spots with dedicated desktop & mobile cameras (1.5s smooth ease)
  useEffect(() => {
    if (viewMode !== 'arrival') return;
    const spot = ARRIVAL_SPOTS.find((s) => s.id === arrivalSpot) ?? ARRIVAL_SPOTS[1];
    const isMobile = size.width < 640;
    const pos = isMobile ? spot.mobileCameraPosition : spot.cameraPosition;
    const tgt = isMobile ? spot.mobileCameraTarget : spot.cameraTarget;
    flyTo(pos, tgt, 1.5);
  }, [viewMode, arrivalSpot, size.width]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      enablePan={false}
      minDistance={viewMode === 'arrival' ? 10 : viewMode === 'cutaway' ? 14 : 28}
      maxDistance={215}
      minPolarAngle={0.18}
      maxPolarAngle={Math.PI / 2 - 0.03}
      target={DEFAULT_TARGET}
    />
  );
}
