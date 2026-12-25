import * as THREE from 'three';

interface Keyframe {
  hour: number;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  rimColor: string;
  rimIntensity: number;
  nightFactor: number;
  exposure: number;
}

const KEYFRAMES: Keyframe[] = [
  {
    hour: 0,
    skyTop: '#0b1629',
    skyMid: '#182b4a',
    skyHorizon: '#2a3f60',
    fogColor: '#1e2e49',
    fogNear: 145,
    fogFar: 470,
    sunColor: '#9fb8e8',
    sunIntensity: 0.46,
    hemiSky: '#3b5380',
    hemiGround: '#1a1f1c',
    hemiIntensity: 0.48,
    rimColor: '#6b89bd',
    rimIntensity: 0.36,
    nightFactor: 1.0,
    exposure: 0.96,
  },
  {
    hour: 5.5,
    skyTop: '#1c2b4f',
    skyMid: '#585c7a',
    skyHorizon: '#ba8e7a',
    fogColor: '#8d756d',
    fogNear: 210,
    fogFar: 650,
    sunColor: '#ffba82',
    sunIntensity: 0.85,
    hemiSky: '#8c8eb2',
    hemiGround: '#433c33',
    hemiIntensity: 0.56,
    rimColor: '#6f84b3',
    rimIntensity: 0.35,
    nightFactor: 0.65,
    exposure: 0.98,
  },
  {
    hour: 7.5,
    skyTop: '#5d9ce4',
    skyMid: '#a4ccf0',
    skyHorizon: '#f8dbb0',
    fogColor: '#edd8b6',
    fogNear: 410,
    fogFar: 940,
    sunColor: '#ffdfa8',
    sunIntensity: 2.35,
    hemiSky: '#a8d3ff',
    hemiGround: '#6b854c',
    hemiIntensity: 0.96,
    rimColor: '#8dbff0',
    rimIntensity: 0.68,
    nightFactor: 0.0,
    exposure: 1.05,
  },
  {
    hour: 12.5,
    skyTop: '#4f92e0',
    skyMid: '#8cc0ef',
    skyHorizon: '#f2e0be',
    fogColor: '#e8d9be',
    fogNear: 440,
    fogFar: 980,
    sunColor: '#ffe5bd',
    sunIntensity: 2.75,
    hemiSky: '#a8d3ff',
    hemiGround: '#6c8c4c',
    hemiIntensity: 1.05,
    rimColor: '#90c2f2',
    rimIntensity: 0.78,
    nightFactor: 0.0,
    exposure: 1.06,
  },
  {
    hour: 16.5,
    skyTop: '#4e78a8',
    skyMid: '#8fb1cf',
    skyHorizon: '#f2cfa0',
    fogColor: '#dfc6a8',
    fogNear: 195,
    fogFar: 560,
    sunColor: '#ffcb8c',
    sunIntensity: 2.65,
    hemiSky: '#8cb2dc',
    hemiGround: '#8b7b66',
    hemiIntensity: 0.92,
    rimColor: '#7ea2d1',
    rimIntensity: 0.78,
    nightFactor: 0.08,
    exposure: 1.04,
  },
  {
    hour: 17.85,
    skyTop: '#364f74',
    skyMid: '#768aa6',
    skyHorizon: '#f0b87f',
    fogColor: '#cfae8e',
    fogNear: 155,
    fogFar: 510,
    sunColor: '#ffb770',
    sunIntensity: 2.15,
    hemiSky: '#7d92b5',
    hemiGround: '#544637',
    hemiIntensity: 0.62,
    rimColor: '#7193c4',
    rimIntensity: 0.52,
    nightFactor: 0.36,
    exposure: 0.96,
  },
  {
    hour: 18.5,
    skyTop: '#243658',
    skyMid: '#6b5e72',
    skyHorizon: '#df8c52',
    fogColor: '#9e7562',
    fogNear: 150,
    fogFar: 495,
    sunColor: '#ff9a52',
    sunIntensity: 1.85,
    hemiSky: '#6e769c',
    hemiGround: '#433429',
    hemiIntensity: 0.56,
    rimColor: '#5e79a8',
    rimIntensity: 0.48,
    nightFactor: 0.6,
    exposure: 0.98,
  },
  {
    hour: 20.0,
    skyTop: '#101f3a',
    skyMid: '#263c63',
    skyHorizon: '#425372',
    fogColor: '#2a3a58',
    fogNear: 145,
    fogFar: 465,
    sunColor: '#9cb4de',
    sunIntensity: 0.62,
    hemiSky: '#465e8c',
    hemiGround: '#242622',
    hemiIntensity: 0.54,
    rimColor: '#6e8ec4',
    rimIntensity: 0.4,
    nightFactor: 0.9,
    exposure: 0.98,
  },
  {
    hour: 22.0,
    skyTop: '#0b1629',
    skyMid: '#182b4a',
    skyHorizon: '#2a3f60',
    fogColor: '#1e2e49',
    fogNear: 145,
    fogFar: 470,
    sunColor: '#9fb8e8',
    sunIntensity: 0.46,
    hemiSky: '#3b5380',
    hemiGround: '#1a1f1c',
    hemiIntensity: 0.48,
    rimColor: '#6b89bd',
    rimIntensity: 0.36,
    nightFactor: 1.0,
    exposure: 0.96,
  },
  {
    hour: 24,
    skyTop: '#0b1629',
    skyMid: '#182b4a',
    skyHorizon: '#2a3f60',
    fogColor: '#1e2e49',
    fogNear: 145,
    fogFar: 470,
    sunColor: '#9fb8e8',
    sunIntensity: 0.46,
    hemiSky: '#3b5380',
    hemiGround: '#1a1f1c',
    hemiIntensity: 0.48,
    rimColor: '#6b89bd',
    rimIntensity: 0.36,
    nightFactor: 1.0,
    exposure: 0.96,
  },
];

const cA = new THREE.Color();
const cB = new THREE.Color();

function lerpColor(hexA: string, hexB: string, t: number, target: THREE.Color) {
  cA.set(hexA);
  cB.set(hexB);
  target.copy(cA).lerp(cB, t);
}

export interface TimeOfDayState {
  skyTop: THREE.Color;
  skyMid: THREE.Color;
  skyHorizon: THREE.Color;
  fogColor: THREE.Color;
  fogNear: number;
  fogFar: number;
  sunPos: THREE.Vector3;
  sunDir: THREE.Vector3;
  sunColor: THREE.Color;
  sunIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  rimColor: THREE.Color;
  rimIntensity: number;
  nightFactor: number;
  exposure: number;
}

export function createTimeOfDayState(): TimeOfDayState {
  return {
    skyTop: new THREE.Color(),
    skyMid: new THREE.Color(),
    skyHorizon: new THREE.Color(),
    fogColor: new THREE.Color(),
    fogNear: 112,
    fogFar: 345,
    sunPos: new THREE.Vector3(72, 54, 62),
    sunDir: new THREE.Vector3(0.62, 0.46, 0.54).normalize(),
    sunColor: new THREE.Color(),
    sunIntensity: 2.4,
    hemiSky: new THREE.Color(),
    hemiGround: new THREE.Color(),
    hemiIntensity: 0.76,
    rimColor: new THREE.Color(),
    rimIntensity: 0.52,
    nightFactor: 0,
    exposure: 1.0,
  };
}

export function sampleTimeOfDay(hourInput: number, out: TimeOfDayState): TimeOfDayState {
  const hour = ((hourInput % 24) + 24) % 24;
  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[KEYFRAMES.length - 1];

  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (hour >= KEYFRAMES[i].hour && hour <= KEYFRAMES[i + 1].hour) {
      k0 = KEYFRAMES[i];
      k1 = KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, k1.hour - k0.hour);
  const t = Math.min(1, Math.max(0, (hour - k0.hour) / span));
  const smoothT = t * t * (3 - 2 * t);

  lerpColor(k0.skyTop, k1.skyTop, smoothT, out.skyTop);
  lerpColor(k0.skyMid, k1.skyMid, smoothT, out.skyMid);
  lerpColor(k0.skyHorizon, k1.skyHorizon, smoothT, out.skyHorizon);
  lerpColor(k0.fogColor, k1.fogColor, smoothT, out.fogColor);
  lerpColor(k0.sunColor, k1.sunColor, smoothT, out.sunColor);
  lerpColor(k0.hemiSky, k1.hemiSky, smoothT, out.hemiSky);
  lerpColor(k0.hemiGround, k1.hemiGround, smoothT, out.hemiGround);
  lerpColor(k0.rimColor, k1.rimColor, smoothT, out.rimColor);

  out.fogNear = THREE.MathUtils.lerp(k0.fogNear, k1.fogNear, smoothT);
  out.fogFar = THREE.MathUtils.lerp(k0.fogFar, k1.fogFar, smoothT);
  out.sunIntensity = THREE.MathUtils.lerp(k0.sunIntensity, k1.sunIntensity, smoothT);
  out.hemiIntensity = THREE.MathUtils.lerp(k0.hemiIntensity, k1.hemiIntensity, smoothT);
  out.rimIntensity = THREE.MathUtils.lerp(k0.rimIntensity, k1.rimIntensity, smoothT);
  out.nightFactor = THREE.MathUtils.lerp(k0.nightFactor, k1.nightFactor, smoothT);
  out.exposure = THREE.MathUtils.lerp(k0.exposure, k1.exposure, smoothT);

  // Smooth sun/moon arc from East (6:00) through Noon (12:00) to West (18:00)
  const dayProgress = (hour - 6) / 12; // 0 at 6am, 1 at 6pm
  const elevAngle = Math.sin(dayProgress * Math.PI);
  const isDay = elevAngle >= -0.08;

  if (isDay) {
    const az = THREE.MathUtils.lerp(-Math.PI * 0.48, Math.PI * 0.48, Math.min(1, Math.max(0, dayProgress)));
    const dist = 115;
    const x = Math.sin(az) * dist;
    const y = Math.max(14, elevAngle * 96);
    const z = Math.cos(az * 0.65) * 68;
    out.sunPos.set(x, y, z);
  } else {
    // Cool moonlight position high and angled cleanly across the front facade
    out.sunPos.set(-48, 72, 66);
  }

  out.sunDir.copy(out.sunPos).normalize();
  return out;
}

export function getNightFactor(hour: number): number {
  const s = createTimeOfDayState();
  return sampleTimeOfDay(hour, s).nightFactor;
}

export function formatTimeLabel(hourInput: number): string {
  const normalized = ((hourInput % 24) + 24) % 24;
  const totalMinutes = Math.round(normalized * 60);
  const h24 = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = m.toString().padStart(2, '0');
  return `${h12}:${mm} ${period}`;
}
