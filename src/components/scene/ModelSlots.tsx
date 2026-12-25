import React, { Component, Suspense, useEffect, useMemo, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export interface ScatterPlacement {
  x: number;
  z: number;
  scale: number;
  rotY: number;
}

class ModelErrorBoundary extends Component<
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

function normalizeModel(raw: THREE.Object3D, targetHeight: number): THREE.Object3D {
  const clone = raw.clone(true);
  clone.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if (m && 'alphaTest' in m && (m as THREE.MeshStandardMaterial).map) {
          const sm = m as THREE.MeshStandardMaterial;
          if (sm.transparent || sm.alphaTest > 0) {
            sm.alphaTest = Math.max(0.35, sm.alphaTest);
            sm.side = THREE.DoubleSide;
          }
        }
      });
    }
  });
  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  box.getSize(size);
  const s = size.y > 0.001 ? targetHeight / size.y : 1;
  clone.scale.setScalar(s);
  const box2 = new THREE.Box3().setFromObject(clone);
  clone.position.y -= box2.min.y;
  return clone;
}

function GltfVariationScatter({
  urls,
  placements,
  targetHeight,
}: {
  urls: string[];
  placements: ScatterPlacement[];
  targetHeight: number;
}) {
  const gltfs = urls.map((u) => useGLTF(u));

  const instances = useMemo(() => {
    const baseModels = gltfs.map((g) => normalizeModel(g.scene, targetHeight));
    return placements.map((p, idx) => {
      const obj = baseModels[idx % baseModels.length].clone(true);
      obj.position.set(p.x, 0, p.z);
      obj.rotation.set(0, p.rotY, 0);
      obj.scale.multiplyScalar(p.scale);
      return obj;
    });
  }, [gltfs, placements, targetHeight]);

  return (
    <group>
      {instances.map((obj, idx) => (
        <primitive key={idx} object={obj} />
      ))}
    </group>
  );
}

/**
 * Renders 3-variation CC0 .glb tree/palm models with auto-scale, y=0 grounding,
 * random rotation/scale, and soft shadows whenever URLs are configured in ASSET_MANIFEST.
 * Safely falls back to existing scene geometry if URLs are null or fail to load.
 */
export function GltfTreeGroup({
  urls,
  placements,
  targetHeight,
  fallback = null,
}: {
  urls: Array<string | null> | null;
  placements: ScatterPlacement[];
  targetHeight: number;
  fallback?: React.ReactNode;
}) {
  const validUrls = useMemo(
    () => (urls ?? []).filter((u): u is string => Boolean(u)),
    [urls]
  );

  if (validUrls.length === 0) return <>{fallback}</>;

  return (
    <ModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <GltfVariationScatter
          urls={validUrls}
          placements={placements}
          targetHeight={targetHeight}
        />
      </Suspense>
    </ModelErrorBoundary>
  );
}

function GltfSingleVehicle({
  url,
  position,
  rotationY,
  targetLength,
  bodyColor,
}: {
  url: string;
  position: [number, number, number];
  rotationY: number;
  targetLength: number;
  bodyColor: string;
}) {
  const gltf = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const n = (mesh.name || '').toLowerCase();
        if (n.includes('body') || n.includes('paint') || n.includes('car_shell')) {
          const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
          mat.color.set(bodyColor);
          mesh.material = mat;
        }
      }
    });
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const longest = Math.max(size.x, size.z, 0.001);
    const s = targetLength / longest;
    clone.scale.setScalar(s);
    const box2 = new THREE.Box3().setFromObject(clone);
    clone.position.y -= box2.min.y;
    return clone;
  }, [gltf.scene, targetLength, bodyColor]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <primitive object={normalized} />
    </group>
  );
}

export function GltfVehicleSlot({
  url,
  position,
  rotationY,
  targetLength,
  bodyColor,
  fallback,
}: {
  url: string | null;
  position: [number, number, number];
  rotationY: number;
  targetLength: number;
  bodyColor: string;
  fallback: React.ReactNode;
}) {
  if (!url) return <>{fallback}</>;

  return (
    <ModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <GltfSingleVehicle
          url={url}
          position={position}
          rotationY={rotationY}
          targetLength={targetLength}
          bodyColor={bodyColor}
        />
      </Suspense>
    </ModelErrorBoundary>
  );
}

export interface PropPlacement {
  x: number;
  y: number;
  z: number;
  scale?: number;
  rotY?: number;
}

function GltfPropInstances({
  url,
  placements,
  targetHeight,
}: {
  url: string;
  placements: PropPlacement[];
  targetHeight: number;
}) {
  const gltf = useGLTF(url);

  const objects = useMemo(() => {
    const base = normalizeModel(gltf.scene, targetHeight);
    return placements.map((p) => {
      const obj = base.clone(true);
      obj.position.set(p.x, p.y, p.z);
      obj.rotation.set(0, p.rotY ?? 0, 0);
      if (p.scale && p.scale !== 1) obj.scale.multiplyScalar(p.scale);
      return obj;
    });
  }, [gltf.scene, placements, targetHeight]);

  return (
    <group>
      {objects.map((obj, idx) => (
        <primitive key={idx} object={obj} />
      ))}
    </group>
  );
}

/**
 * Renders optimized CC0 .glb architectural props (planter boxes, brass vessels, street furniture)
 * grounded flush at placement.y with soft shadows and silent fallback if unavailable.
 */
export function GltfPropCluster({
  url,
  placements,
  targetHeight,
}: {
  url: string | null;
  placements: PropPlacement[];
  targetHeight: number;
}) {
  if (!url || placements.length === 0) return null;

  return (
    <ModelErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <GltfPropInstances
          url={url}
          placements={placements}
          targetHeight={targetHeight}
        />
      </Suspense>
    </ModelErrorBoundary>
  );
}

/**
 * Optional sharp transparent-sky panoramic skyline ring image (2:1 PNG/WebP).
 * Replaces the procedural skyline cubes immediately when set in ASSET_MANIFEST.skylineBackdrop.
 */
export function SkylineBackdropRing({ url }: { url: string | null }) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!url) {
      setTex(null);
      return;
    }
    let cancelled = false;
    new THREE.TextureLoader().load(url, (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.wrapS = THREE.RepeatWrapping;
      loaded.needsUpdate = true;
      if (!cancelled) setTex(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (!tex) return null;

  return (
    <mesh position={[0, 42, 0]} name="skyline-backdrop-ring">
      <cylinderGeometry args={[280, 280, 105, 64, 1, true]} />
      <meshBasicMaterial
        map={tex}
        transparent
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  );
}
