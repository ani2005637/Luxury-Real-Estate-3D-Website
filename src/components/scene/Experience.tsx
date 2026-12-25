import React, { Component, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, HueSaturation, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useAppStore } from '../../store/useAppStore';
import { WebGLFallback } from '../ui/WebGLFallback';
import { SkyAndLighting } from './SkyAndLighting';
import { Environment } from './Environment';
import { Tower } from './Tower';
import { ArrivalScene } from './ArrivalScene';
import { CameraRig } from './CameraRig';
import { RoomInterior } from './RoomInterior';

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function ScenePerfProbe() {
  const { gl } = useThree();
  const accumRef = useRef({ time: 0, frames: 0 });

  useFrame((_, delta) => {
    const a = accumRef.current;
    a.time += delta;
    a.frames += 1;
    if (a.time >= 1.0) {
      const fps = Math.round(a.frames / a.time);
      (window as unknown as Record<string, unknown>).__SCENE_STATS__ = {
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        fps,
      };
      a.time = 0;
      a.frames = 0;
    }
  });

  return null;
}

export function Experience() {
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL());
  const [contextLost, setContextLost] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [isNarrow, setIsNarrow] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const reducedMotion = useReducedMotion();
  const viewMode = useAppStore((s) => s.viewMode);
  const setWebglUnavailable = useAppStore((s) => s.setWebglUnavailable);
  const inRoom = viewMode === 'room';

  useEffect(() => {
    setWebglUnavailable(!webglOk || contextLost);
    return () => setWebglUnavailable(false);
  }, [webglOk, contextLost, setWebglUnavailable]);

  useEffect(() => {
    const onResize = () => setIsNarrow(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!webglOk || contextLost) {
    return (
      <WebGLFallback
        reason={
          contextLost
            ? 'The 3D graphics context was paused or lost. Use the interactive gallery below or retry 3D.'
            : 'WebGL is unavailable in this browser. Browse every residence and room photo below.'
        }
        onRetry={() => {
          setContextLost(false);
          setWebglOk(detectWebGL());
          setRetryKey((k) => k + 1);
        }}
      />
    );
  }

  // Adaptive quality tier: skip expensive post-processing on mobile or reduced-motion devices
  const usePostFx = !inRoom && !isNarrow && !reducedMotion;

  return (
    <SceneErrorBoundary
      fallback={
        <WebGLFallback
          reason="The 3D scene encountered a rendering error. Use the interactive gallery below."
          onRetry={() => setRetryKey((k) => k + 1)}
        />
      }
    >
      <div className="h-full w-full" aria-label="Interactive 3D luxury residence scene">
        <Canvas
          key={retryKey}
          shadows="percentage"
          dpr={isNarrow ? [1, 1.5] : [1, 2]}
          camera={{ position: [48, 42, 148], fov: 38, near: 0.2, far: 1200 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
          onCreated={({ gl }) => {
            const el = gl.domElement;
            el.addEventListener(
              'webglcontextlost',
              (e) => {
                e.preventDefault();
                setContextLost(true);
              },
              false
            );
            el.addEventListener('webglcontextrestored', () => setContextLost(false), false);
          }}
          style={{ display: 'block', width: '100%', height: '100%' }}
          className="block h-full w-full touch-none"
        >
          <ScenePerfProbe />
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

          {usePostFx && (
            <EffectComposer multisampling={0}>
              <Bloom
                mipmapBlur
                luminanceThreshold={1.06}
                intensity={0.32}
                radius={0.55}
              />
              <HueSaturation saturation={0.08} />
              <Vignette offset={0.28} darkness={0.3} />
              <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            </EffectComposer>
          )}
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
