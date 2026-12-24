import type React from 'react';
import { useMemo, useRef } from 'react';
import { Environment as DreiEnvironment, Lightformer } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';
import { createTimeOfDayState, sampleTimeOfDay } from '../../utils/timeOfDay';

function SkyDome({ material }: { material: THREE.ShaderMaterial }) {
  return (
    <mesh material={material} name="sky-dome">
      <sphereGeometry args={[680, 32, 20]} />
    </mesh>
  );
}

function StarField({ nightRef }: { nightRef: React.MutableRefObject<number> }) {
  const pointsRef = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const count = 480;
    const arr = new Float32Array(count * 3);
    let seed = 4242;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(0.05 + rand() * 0.92); // upper sky hemisphere down near skyline
      const r = 640;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi);
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, []);

  useFrame(() => {
    if (!pointsRef.current) return;
    const mat = pointsRef.current.material as THREE.PointsMaterial;
    const n = THREE.MathUtils.smoothstep(nightRef.current, 0.35, 0.95);
    mat.opacity = n * 0.95;
    pointsRef.current.visible = n > 0.02;
  });

  return (
    <points ref={pointsRef} renderOrder={1}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ffffff"
        size={2.8}
        sizeAttenuation={false}
        transparent
        opacity={0}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

export function SkyAndLighting() {
  const { gl, scene } = useThree();
  const stateRef = useRef(createTimeOfDayState());
  const nightRef = useRef(0);

  const sunRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const bgRef = useRef<THREE.Color>(null);

  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color('#5a86b3') },
        uMidColor: { value: new THREE.Color('#b5c8d6') },
        uHorizonColor: { value: new THREE.Color('#dfd4c3') },
        uSunDir: { value: new THREE.Vector3(0.62, 0.46, 0.54).normalize() },
        uNightFactor: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform float uNightFactor;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
          col = mix(col, uTopColor, smoothstep(0.24, 0.85, h));
          float sunAmt = max(dot(dir, uSunDir), 0.0);
          float dayGlow = 1.0 - smoothstep(0.4, 0.9, uNightFactor);
          col += vec3(1.0, 0.78, 0.48) * pow(sunAmt, 14.0) * 0.28 * dayGlow;
          col += vec3(1.0, 0.95, 0.84) * pow(sunAmt, 220.0) * 0.8 * dayGlow;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useFrame(() => {
    const hour = useAppStore.getState().timeOfDay;
    const tod = sampleTimeOfDay(hour, stateRef.current);
    nightRef.current = tod.nightFactor;

    skyMaterial.uniforms.uTopColor.value.copy(tod.skyTop);
    skyMaterial.uniforms.uMidColor.value.copy(tod.skyMid);
    skyMaterial.uniforms.uHorizonColor.value.copy(tod.skyHorizon);
    skyMaterial.uniforms.uSunDir.value.copy(tod.sunDir);
    skyMaterial.uniforms.uNightFactor.value = tod.nightFactor;

    if (bgRef.current) {
      bgRef.current.copy(tod.fogColor);
    }
    if (fogRef.current) {
      fogRef.current.color.copy(tod.fogColor);
      fogRef.current.near = tod.fogNear;
      fogRef.current.far = tod.fogFar;
    }
    if (sunRef.current) {
      sunRef.current.position.copy(tod.sunPos);
      sunRef.current.color.copy(tod.sunColor);
      sunRef.current.intensity = tod.sunIntensity;
    }
    if (rimRef.current) {
      rimRef.current.color.copy(tod.rimColor);
      rimRef.current.intensity = tod.rimIntensity;
    }
    if (hemiRef.current) {
      hemiRef.current.color.copy(tod.hemiSky);
      hemiRef.current.groundColor.copy(tod.hemiGround);
      hemiRef.current.intensity = tod.hemiIntensity;
    }

    gl.toneMappingExposure = tod.exposure;
    // Scale reflections down gracefully at night so dark sky reads accurately
    scene.environmentIntensity = THREE.MathUtils.lerp(1.0, 0.24, tod.nightFactor);
  });

  return (
    <>
      <color ref={bgRef} attach="background" args={['#dfd4c3']} />
      <fog ref={fogRef} attach="fog" args={['#dfd4c3', 112, 345]} />
      <SkyDome material={skyMaterial} />
      <StarField nightRef={nightRef} />

      <hemisphereLight ref={hemiRef} args={['#c8dff5', '#70684c', 0.76]} />

      <directionalLight
        ref={sunRef}
        position={[72, 54, 62]}
        intensity={2.4}
        color="#ffebd0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={10}
        shadow-camera-far={260}
        shadow-camera-left={-75}
        shadow-camera-right={75}
        shadow-camera-top={90}
        shadow-camera-bottom={-35}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />

      <directionalLight ref={rimRef} position={[-65, 32, -45]} intensity={0.52} color="#a9c8e8" />

      <DreiEnvironment resolution={256} frames={1}>
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#d8ebff"
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={24}
        />
        <Lightformer
          form="circle"
          intensity={2.6}
          color="#ffe3ba"
          position={[14, 7, 12]}
          scale={6}
        />
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#9cb27f"
          position={[0, -5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[30, 30, 1]}
        />
      </DreiEnvironment>
    </>
  );
}
