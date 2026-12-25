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
        uTopColor: { value: new THREE.Color('#6FA8E8') },
        uMidColor: { value: new THREE.Color('#a5ccf0') },
        uHorizonColor: { value: new THREE.Color('#F6D7A7') },
        uSunDir: { value: new THREE.Vector3(0.62, 0.46, 0.54).normalize() },
        uNightFactor: { value: 0 },
        uTime: { value: 0 },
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
        uniform float uTime;
        varying vec3 vWorldPos;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }
        float fbm(vec2 p) {
          float v = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 4; i++) {
            v += amp * noise(p);
            p *= 2.04;
            amp *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));
          col = mix(col, uTopColor, smoothstep(0.18, 0.72, h));

          float dayGlow = 1.0 - smoothstep(0.35, 0.9, uNightFactor);

          // Soft billowing sunlit clouds visible cleanly behind the tower and horizon
          if (dir.y > 0.01) {
            vec2 cuv = dir.xz / (dir.y + 0.19) * 1.15 + vec2(uTime * 0.004 + 2.4, 1.3);
            float n = fbm(cuv);
            float n2 = fbm(cuv * 2.1 + vec2(3.7, -1.2));
            float cloud = smoothstep(0.36, 0.68, mix(n, n2, 0.35)) * smoothstep(0.01, 0.09, dir.y) * (1.0 - smoothstep(0.68, 0.96, dir.y));
            vec3 cloudCol = mix(vec3(0.99, 0.97, 0.94), vec3(1.0, 0.91, 0.78), smoothstep(0.0, 0.45, max(dot(dir, uSunDir), 0.0)));
            col = mix(col, cloudCol, cloud * 0.82 * dayGlow);
          }

          float sunAmt = max(dot(dir, uSunDir), 0.0);
          col += vec3(1.0, 0.82, 0.55) * pow(sunAmt, 12.0) * 0.34 * dayGlow;
          col += vec3(1.0, 0.96, 0.86) * pow(sunAmt, 200.0) * 0.85 * dayGlow;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useFrame(({ clock }) => {
    const hour = useAppStore.getState().timeOfDay;
    const tod = sampleTimeOfDay(hour, stateRef.current);
    nightRef.current = tod.nightFactor;

    skyMaterial.uniforms.uTopColor.value.copy(tod.skyTop);
    skyMaterial.uniforms.uMidColor.value.copy(tod.skyMid);
    skyMaterial.uniforms.uHorizonColor.value.copy(tod.skyHorizon);
    skyMaterial.uniforms.uSunDir.value.copy(tod.sunDir);
    skyMaterial.uniforms.uNightFactor.value = tod.nightFactor;
    skyMaterial.uniforms.uTime.value = clock.getElapsedTime();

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
    // Keep glass reflections luminous in daylight and subtly present at blue-hour dusk
    scene.environmentIntensity = THREE.MathUtils.lerp(1.28, 0.44, tod.nightFactor);
  });

  return (
    <>
      <color ref={bgRef} attach="background" args={['#ecd7b4']} />
      <fog ref={fogRef} attach="fog" args={['#ecd7b4', 245, 600]} />
      <SkyDome material={skyMaterial} />
      <StarField nightRef={nightRef} />

      <hemisphereLight ref={hemiRef} args={['#98c8fa', '#688848', 1.08]} />

      <directionalLight
        ref={sunRef}
        position={[72, 54, 62]}
        intensity={2.65}
        color="#FFD29A"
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

      <directionalLight ref={rimRef} position={[-65, 32, -45]} intensity={0.85} color="#88bdf2" />

      <DreiEnvironment resolution={256} frames={1}>
        <Lightformer
          form="ring"
          intensity={2.1}
          color="#b9dcff"
          position={[0, 14, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={28}
        />
        <Lightformer
          form="circle"
          intensity={3.0}
          color="#ffe3b3"
          position={[14, 7, 12]}
          scale={7}
        />
        <Lightformer
          form="rect"
          intensity={0.38}
          color="#d8cec0"
          position={[0, -5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[32, 32, 1]}
        />
      </DreiEnvironment>
    </>
  );
}
