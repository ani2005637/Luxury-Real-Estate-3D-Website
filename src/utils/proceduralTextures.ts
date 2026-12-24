import * as THREE from 'three';

function makeSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

let cachedGrassTexture: THREE.CanvasTexture | null = null;
let cachedWoodTexture: THREE.CanvasTexture | null = null;
let cachedFlutedWalnutTexture: THREE.CanvasTexture | null = null;
let cachedAsphaltTexture: THREE.CanvasTexture | null = null;
let cachedTravertineTexture: THREE.CanvasTexture | null = null;
let cachedMarbleTexture: THREE.CanvasTexture | null = null;
let cachedOnyxTexture: THREE.CanvasTexture | null = null;
let cachedBoucleTexture: THREE.CanvasTexture | null = null;
let cachedPoolTileTexture: THREE.CanvasTexture | null = null;
let cachedAbstractArtTexture: THREE.CanvasTexture | null = null;
let cachedWarmArtTexture: THREE.CanvasTexture | null = null;
let cachedCityFacadeTexture: THREE.CanvasTexture | null = null;
let cachedCityEmissiveTexture: THREE.CanvasTexture | null = null;

export function getGrassTexture(): THREE.CanvasTexture {
  if (cachedGrassTexture) return cachedGrassTexture;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(101);

  ctx.fillStyle = '#536b3c';
  ctx.fillRect(0, 0, size, size);

  // Realistic golf fairway mowing stripes
  const stripeW = size / 8;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(138, 164, 96, 0.24)' : 'rgba(54, 72, 36, 0.16)';
    ctx.fillRect(i * stripeW, 0, stripeW, size);
  }

  // Organic multi-tone turf noise & micro blades
  for (let i = 0; i < 16000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = rand();
    ctx.fillStyle =
      v > 0.62
        ? 'rgba(154, 174, 102, 0.18)'
        : v > 0.3
        ? 'rgba(66, 86, 44, 0.18)'
        : 'rgba(118, 134, 76, 0.14)';
    ctx.fillRect(x, y, 1.5 + rand() * 3, 1.5 + rand() * 2.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cachedGrassTexture = tex;
  return tex;
}

export function getWoodTexture(): THREE.CanvasTexture {
  if (cachedWoodTexture) return cachedWoodTexture;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(202);

  ctx.fillStyle = '#92623c';
  ctx.fillRect(0, 0, size, size);

  const plankCount = 8;
  const plankH = size / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const baseShift = (rand() - 0.5) * 28;
    const r0 = 148 + baseShift;
    const g0 = 100 + baseShift * 0.7;
    const b0 = 62 + baseShift * 0.48;
    ctx.fillStyle = `rgb(${r0 | 0},${g0 | 0},${b0 | 0})`;
    ctx.fillRect(0, p * plankH, size, plankH);

    // Fine wood grain fibers
    for (let y = 0; y < plankH; y += 1.5) {
      const wave = Math.sin((y + p * 7) * 0.25) * 10 + (rand() - 0.5) * 18;
      ctx.fillStyle =
        wave > 0
          ? `rgba(210,164,116,${0.05 + rand() * 0.08})`
          : `rgba(48,28,14,${0.06 + rand() * 0.1})`;
      ctx.fillRect(0, p * plankH + y, size, 1.5);
    }

    // Horizontal plank bevel seam
    ctx.fillStyle = 'rgba(34, 18, 8, 0.42)';
    ctx.fillRect(0, p * plankH, size, 2);
    // Staggered vertical end joint
    const jointX = ((p * 173 + 90) % size);
    ctx.fillRect(jointX, p * plankH, 2, plankH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cachedWoodTexture = tex;
  return tex;
}

export function getFlutedWalnutTexture(): THREE.CanvasTexture {
  if (cachedFlutedWalnutTexture) return cachedFlutedWalnutTexture;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const slatCount = 32;
  const slatW = size / slatCount;

  for (let i = 0; i < slatCount; i++) {
    const grad = ctx.createLinearGradient(i * slatW, 0, (i + 1) * slatW, 0);
    grad.addColorStop(0, '#2b1b10');
    grad.addColorStop(0.22, '#694429');
    grad.addColorStop(0.55, '#865a38');
    grad.addColorStop(0.84, '#4e311c');
    grad.addColorStop(1, '#1e120a');
    ctx.fillStyle = grad;
    ctx.fillRect(i * slatW, 0, slatW, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cachedFlutedWalnutTexture = tex;
  return tex;
}

export function getAsphaltTexture(): THREE.CanvasTexture {
  if (cachedAsphaltTexture) return cachedAsphaltTexture;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(303);

  ctx.fillStyle = '#36393e';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 16000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const l = 42 + Math.floor(rand() * 44);
    ctx.fillStyle = `rgba(${l},${l},${l + 2},0.36)`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cachedAsphaltTexture = tex;
  return tex;
}

export function getTravertineTexture(): THREE.CanvasTexture {
  if (cachedTravertineTexture) return cachedTravertineTexture;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(404);

  ctx.fillStyle = '#dfd6c7';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const v = 210 + Math.floor((rand() - 0.5) * 28);
    ctx.fillStyle = `rgba(${v},${v - 8},${v - 20},0.32)`;
    ctx.fillRect(0, y, size, 1.5 + rand() * 2);
  }

  // Subtle architectural stone joint lines
  ctx.fillStyle = 'rgba(116, 104, 86, 0.22)';
  for (let x = 0; x < size; x += 128) ctx.fillRect(x, 0, 2, size);
  for (let y = 0; y < size; y += 128) ctx.fillRect(0, y, size, 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedTravertineTexture = tex;
  return tex;
}

export function getMarbleTexture(): THREE.CanvasTexture {
  if (cachedMarbleTexture) return cachedMarbleTexture;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(606);

  // Soft cloudy warm cream background
  ctx.fillStyle = '#f3ede3';
  ctx.fillRect(0, 0, size, size);
  for (let c = 0; c < 18; c++) {
    const g = ctx.createRadialGradient(
      rand() * size,
      rand() * size,
      10,
      rand() * size,
      rand() * size,
      140
    );
    g.addColorStop(0, 'rgba(218,205,184,0.22)');
    g.addColorStop(1, 'rgba(243,237,227,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // Organic branching Calacatta gold & taupe veining
  for (let v = 0; v < 34; v++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    const gold = v % 3 === 0;
    ctx.strokeStyle = gold
      ? `rgba(193, 150, 62, ${0.18 + rand() * 0.22})`
      : `rgba(122, 108, 92, ${0.14 + rand() * 0.22})`;
    ctx.lineWidth = gold ? 1 + rand() * 3.8 : 0.8 + rand() * 5.2;
    for (let s = 0; s < 16; s++) {
      const nx = x + (rand() - 0.3) * 58;
      const ny = y + (rand() - 0.5) * 44;
      ctx.quadraticCurveTo((x + nx) * 0.5 + (rand() - 0.5) * 24, (y + ny) * 0.5 + (rand() - 0.5) * 24, nx, ny);
      x = nx;
      y = ny;
    }
    ctx.stroke();
  }

  // Large square slab grid lines
  ctx.strokeStyle = 'rgba(130, 118, 98, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0, 0, size / 2, size / 2);
  ctx.strokeRect(size / 2, size / 2, size / 2, size / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cachedMarbleTexture = tex;
  return tex;
}

export function getOnyxTexture(): THREE.CanvasTexture {
  if (cachedOnyxTexture) return cachedOnyxTexture;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(707);

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#f8e6c8');
  grad.addColorStop(0.45, '#e8b66f');
  grad.addColorStop(0.75, '#f2cc8f');
  grad.addColorStop(1, '#fbeed8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 28; i++) {
    ctx.beginPath();
    let x = 0;
    let y = rand() * size;
    ctx.moveTo(x, y);
    ctx.strokeStyle =
      i % 2 === 0
        ? `rgba(176, 108, 42, ${0.18 + rand() * 0.22})`
        : `rgba(255, 244, 220, ${0.22 + rand() * 0.2})`;
    ctx.lineWidth = 3 + rand() * 16;
    for (let s = 0; s < 9; s++) {
      x += size / 8;
      y += (rand() - 0.5) * 62;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedOnyxTexture = tex;
  return tex;
}

export function getBoucleTexture(): THREE.CanvasTexture {
  if (cachedBoucleTexture) return cachedBoucleTexture;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(808);

  ctx.fillStyle = '#d9cfbd';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 3) {
    for (let x = 0; x < size; x += 3) {
      const shade = Math.floor((rand() - 0.5) * 32);
      ctx.fillStyle = `rgb(${216 + shade},${206 + shade},${188 + shade})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedBoucleTexture = tex;
  return tex;
}

export function getPoolTileTexture(): THREE.CanvasTexture {
  if (cachedPoolTileTexture) return cachedPoolTileTexture;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(909);

  ctx.fillStyle = '#12889b';
  ctx.fillRect(0, 0, size, size);
  const step = 16;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const v = rand();
      ctx.fillStyle =
        v > 0.65 ? '#20adc0' : v > 0.35 ? '#1898ad' : '#107b8f';
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedPoolTileTexture = tex;
  return tex;
}

export function getAbstractArtTexture(warm = false): THREE.CanvasTexture {
  if (!warm && cachedAbstractArtTexture) return cachedAbstractArtTexture;
  if (warm && cachedWarmArtTexture) return cachedWarmArtTexture;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(warm ? 1202 : 1101);

  if (warm) {
    const g = ctx.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, '#e5d3bc');
    g.addColorStop(0.5, '#c87e52');
    g.addColorStop(1, '#f2e8da');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(182, 92, 48, 0.38)' : 'rgba(242, 233, 218, 0.5)';
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, 60 + rand() * 110, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#183630';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#255249';
    ctx.fillRect(36, 48, size - 72, size * 0.52);
    ctx.fillStyle = '#c19a45';
    ctx.fillRect(92, 165, 195, 78);
    ctx.fillRect(245, 250, 145, 28);
    ctx.fillStyle = 'rgba(242, 237, 227, 0.25)';
    ctx.fillRect(60, 310, 260, 44);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (warm) cachedWarmArtTexture = tex;
  else cachedAbstractArtTexture = tex;
  return tex;
}

export function getCityFacadeTextures(): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  if (cachedCityFacadeTexture && cachedCityEmissiveTexture) {
    return { map: cachedCityFacadeTexture, emissiveMap: cachedCityEmissiveTexture };
  }

  const w = 128;
  const h = 256;
  const cMap = document.createElement('canvas');
  cMap.width = w;
  cMap.height = h;
  const ctxM = cMap.getContext('2d')!;

  const cEm = document.createElement('canvas');
  cEm.width = w;
  cEm.height = h;
  const ctxE = cEm.getContext('2d')!;

  const rand = makeSeededRandom(505);

  ctxM.fillStyle = '#aeb9c4';
  ctxM.fillRect(0, 0, w, h);
  ctxE.fillStyle = '#000000';
  ctxE.fillRect(0, 0, w, h);

  const cols = 8;
  const rows = 32;
  const cw = w / cols;
  const rh = h / rows;

  for (let r = 1; r < rows - 1; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = rand();
      ctxM.fillStyle = shade > 0.55 ? '#7c8d9e' : '#657586';
      ctxM.fillRect(c * cw + 2, r * rh + 1.5, cw - 4, rh - 2.5);

      if (rand() > 0.58) {
        const warm = rand() > 0.32;
        ctxE.fillStyle = warm ? '#ffd088' : '#d8e8ff';
        ctxE.fillRect(c * cw + 2, r * rh + 1.5, cw - 4, rh - 2.5);
      }
    }
  }

  const map = new THREE.CanvasTexture(cMap);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const emissiveMap = new THREE.CanvasTexture(cEm);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  cachedCityFacadeTexture = map;
  cachedCityEmissiveTexture = emissiveMap;
  return { map, emissiveMap };
}
