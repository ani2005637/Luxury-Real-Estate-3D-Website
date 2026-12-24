import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, HueSaturation, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';
import { SkyAndLighting } from './SkyAndLighting';
import { Environment } from './Environment';
import { Tower } from './Tower';
import { ArrivalScene } from './ArrivalScene';
import { CameraRig } from './CameraRig';
import { RoomInterior } from './RoomInterior';

export function Experience() {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  const viewMode = useAppStore((s) => s.viewMode);
  const inRoom = viewMode === 'room';

  return (
    <Canvas
      shadows="percentage"
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [48, 42, 148], fov: 38, near: 0.2, far: 1200 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
      }}
      style={{ display: 'block', width: '100%', height: '100%' }}
      className="block h-full w-full touch-none"
    >
      {inRoom ? (
        <RoomInterior />
      ) : (
        <>
          <SkyAndLighting />
          <Environment />
          <Tower />
          <ArrivalScene />
          <CameraRig />
        </>
      )}

      {!inRoom && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1.06}
            intensity={0.38}
            radius={0.55}
          />
          <HueSaturation saturation={0.14} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
