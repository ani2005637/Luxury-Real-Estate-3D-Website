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
let cachedLeafSprayTexture: THREE.CanvasTexture | null = null;
let cachedCityFacadeTexture: THREE.CanvasTexture | null = null;
let cachedCityEmissiveTexture: THREE.CanvasTexture | null = null;
let cachedGrassBumpTexture: THREE.CanvasTexture | null = null;
let cachedTravertineBumpTexture: THREE.CanvasTexture | null = null;
let cachedWoodBumpTexture: THREE.CanvasTexture | null = null;
let cachedAsphaltBumpTexture: THREE.CanvasTexture | null = null;

function makeNoiseBump(
  size: number,
  seed: number,
  repeat: number,
  draw: (ctx: CanvasRenderingContext2D, rand: () => number, size: number) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(seed);
  draw(ctx, rand, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 4;
  return tex;
}

export function getGrassBumpTexture(): THREE.CanvasTexture {
  if (cachedGrassBumpTexture) return cachedGrassBumpTexture;
  cachedGrassBumpTexture = makeNoiseBump(256, 3101, 20, (ctx, rand, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 16000; i++) {
      const v = Math.floor(85 + rand() * 88);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * s, rand() * s, 1 + rand() * 2, 1 + rand() * 2.5);
    }
  });
  return cachedGrassBumpTexture;
}

export function getTravertineBumpTexture(): THREE.CanvasTexture {
  if (cachedTravertineBumpTexture) return cachedTravertineBumpTexture;
  cachedTravertineBumpTexture = makeNoiseBump(256, 3102, 2, (ctx, rand, s) => {
    ctx.fillStyle = '#8a8a8a';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) {
      const y = rand() * s;
      const v = Math.floor(105 + rand() * 55);
      ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
      ctx.fillRect(rand() * s, y, 8 + rand() * 44, 1 + rand() * 2.2);
    }
    ctx.strokeStyle = 'rgba(70,70,70,0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, 0, s / 2, s / 2);
    ctx.strokeRect(s / 2, s / 2, s / 2, s / 2);
  });
  return cachedTravertineBumpTexture;
}

export function getWoodBumpTexture(): THREE.CanvasTexture {
  if (cachedWoodBumpTexture) return cachedWoodBumpTexture;
  cachedWoodBumpTexture = makeNoiseBump(256, 3103, 2, (ctx, rand, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      const v = Math.floor(100 + Math.sin(y * 0.22) * 20 + rand() * 32);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, s, 2);
    }
    ctx.fillStyle = 'rgba(40,40,40,0.6)';
    for (let p = 0; p < 8; p++) {
      ctx.fillRect(0, p * (s / 8), s, 1.5);
    }
  });
  return cachedWoodBumpTexture;
}

export function getAsphaltBumpTexture(): THREE.CanvasTexture {
  if (cachedAsphaltBumpTexture) return cachedAsphaltBumpTexture;
  cachedAsphaltBumpTexture = makeNoiseBump(256, 3104, 14, (ctx, rand, s) => {
    ctx.fillStyle = '#7c7c7c';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 20000; i++) {
      const v = Math.floor(65 + rand() * 125);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * s, rand() * s, 1.2 + rand() * 1.6, 1.2 + rand() * 1.6);
    }
  });
  return cachedAsphaltBumpTexture;
}

export function getGrassTexture(): THREE.CanvasTexture {
  if (cachedGrassTexture) return cachedGrassTexture;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(101);

  // Rich natural deep parkland grass base (NO harsh bright neon stripes!)
  ctx.fillStyle = '#3f6729';
  ctx.fillRect(0, 0, size, size);

  // Soft organic dappled turf variation clouds
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 18 + rand() * 54;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const tone = rand();
    if (tone > 0.62) {
      g.addColorStop(0, 'rgba(84, 124, 52, 0.22)');
      g.addColorStop(1, 'rgba(84, 124, 52, 0)');
    } else if (tone > 0.3) {
      g.addColorStop(0, 'rgba(46, 78, 30, 0.24)');
      g.addColorStop(1, 'rgba(46, 78, 30, 0)');
    } else {
      g.addColorStop(0, 'rgba(72, 108, 44, 0.18)');
      g.addColorStop(1, 'rgba(72, 108, 44, 0)');
    }
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Fine organic blade-level turf grain
  for (let i = 0; i < 18000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = rand();
    ctx.fillStyle =
      v > 0.65
        ? 'rgba(104, 146, 66, 0.22)'
        : v > 0.32
        ? 'rgba(42, 74, 28, 0.22)'
        : 'rgba(66, 106, 40, 0.18)';
    ctx.fillRect(x, y, 1.5 + rand() * 2.5, 1.5 + rand() * 2.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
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

  // Neutral bright aggregate grain so material color="#4A4D52" renders true medium asphalt (never multiplied to black!)
  ctx.fillStyle = '#c8ccd2';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 16000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const l = 165 + Math.floor(rand() * 68);
    ctx.fillStyle = `rgba(${l},${l},${l + 4},0.42)`;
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

export function getLeafSprayTexture(): THREE.CanvasTexture {
  if (cachedLeafSprayTexture) return cachedLeafSprayTexture;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRandom(1414);

  ctx.clearRect(0, 0, size, size);
  const shades = ['#4E7E36', '#5E933F', '#6EA649', '#3F6A2B', '#7FB355'];

  // Layered slender olive leaf clusters with alpha gaps so sunlight filters naturally
  for (let i = 0; i < 68; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = Math.pow(rand(), 0.7) * 92;
    const cx = size * 0.5 + Math.cos(angle) * dist;
    const cy = size * 0.5 + Math.sin(angle) * dist;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rand() * Math.PI * 2);
    ctx.fillStyle = shades[Math.floor(rand() * shades.length)];
    ctx.beginPath();
    ctx.ellipse(0, 0, 18 + rand() * 14, 7 + rand() * 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cachedLeafSprayTexture = tex;
  return tex;
}

export function getCityFacadeTextures(): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  if (cachedCityFacadeTexture && cachedCityEmissiveTexture) {
    return { map: cachedCityFacadeTexture, emissiveMap: cachedCityEmissiveTexture };
  }

  const w = 512;
  const h = 1024;
  const cMap = document.createElement('canvas');
  cMap.width = w;
  cMap.height = h;
  const ctxM = cMap.getContext('2d')!;

  const cEm = document.createElement('canvas');
  cEm.width = w;
  cEm.height = h;
  const ctxE = cEm.getContext('2d')!;

  const rand = makeSeededRandom(505);

  // Subtle vertical atmospheric reflection gradient across curtain-wall glass towers
  const skyGrad = ctxM.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, '#c8d6e4');
  skyGrad.addColorStop(0.55, '#9ab0c4');
  skyGrad.addColorStop(1, '#7c8ea0');
  ctxM.fillStyle = skyGrad;
  ctxM.fillRect(0, 0, w, h);

  ctxE.fillStyle = '#000000';
  ctxE.fillRect(0, 0, w, h);

  const cols = 12;
  const rows = 44;
  const cw = w / cols;
  const rh = h / rows;

  // Crisp spandrel horizontal bands every floor
  for (let r = 0; r < rows; r++) {
    ctxM.fillStyle = r % 10 === 0 ? '#5c6c7c' : '#8596a8';
    ctxM.fillRect(0, r * rh, w, 4);
  }

  // Sharp glass window panes with architectural mullions, mechanical dark bands & varied blue-hour occupancy
  for (let r = 1; r < rows - 1; r++) {
    const isMechanical = r % 11 === 0 || r === rows - 2;
    const floorLitProb = isMechanical ? 0.02 : rand() > 0.3 ? 0.2 + rand() * 0.28 : 0.06;
    const isOfficeStrip = rand() > 0.78;
    for (let c = 0; c < cols; c++) {
      const shade = rand();
      ctxM.fillStyle = isMechanical
        ? '#394858'
        : shade > 0.72
          ? '#a9c3da'
          : shade > 0.38
            ? '#6c88a2'
            : '#4e667e';
      ctxM.fillRect(c * cw + 3, r * rh + 4, cw - 6, rh - 6);

      // Subtle specular glint highlight on glass corners
      if (!isMechanical && shade > 0.8) {
        ctxM.fillStyle = 'rgba(235, 246, 255, 0.2)';
        ctxM.fillRect(c * cw + 4, r * rh + 5, (cw - 8) * 0.45, rh - 8);
      }

      if (rand() < floorLitProb) {
        const bright = rand();
        ctxE.fillStyle = isOfficeStrip
          ? '#b8cce2'
          : bright > 0.65
            ? '#f0cfa0'
            : bright > 0.28
              ? '#c99c68'
              : '#7d6952';
        ctxE.fillRect(c * cw + 4, r * rh + 5, cw - 8, rh - 8);
      }
    }
  }

  const map = new THREE.CanvasTexture(cMap);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const emissiveMap = new THREE.CanvasTexture(cEm);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 4;

  cachedCityFacadeTexture = map;
  cachedCityEmissiveTexture = emissiveMap;
  return { map, emissiveMap };
}
