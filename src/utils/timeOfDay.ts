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
    skyTop: '#060a16',
    skyMid: '#0f1830',
    skyHorizon: '#17233a',
    fogColor: '#121b2d',
    fogNear: 195,
    fogFar: 640,
    sunColor: '#9fb8e8',
    sunIntensity: 0.42,
    hemiSky: '#28395c',
    hemiGround: '#1a1e18',
    hemiIntensity: 0.42,
    rimColor: '#4c6596',
    rimIntensity: 0.28,
    nightFactor: 1.0,
    exposure: 0.92,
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
    skyTop: '#6FA8E8',
    skyMid: '#a5ccf0',
    skyHorizon: '#F6D7A7',
    fogColor: '#ecd7b4',
    fogNear: 280,
    fogFar: 740,
    sunColor: '#FFD29A',
    sunIntensity: 2.65,
    hemiSky: '#98c8fa',
    hemiGround: '#a89f8c',
    hemiIntensity: 1.05,
    rimColor: '#88bdf2',
    rimIntensity: 0.85,
    nightFactor: 0.0,
    exposure: 1.06,
  },
  {
    hour: 18.5,
    skyTop: '#2b3e68',
    skyMid: '#8a6d76',
    skyHorizon: '#db8c58',
    fogColor: '#a87c66',
    fogNear: 205,
    fogFar: 640,
    sunColor: '#ff9d5c',
    sunIntensity: 1.55,
    hemiSky: '#8c7e9e',
    hemiGround: '#4a3a2d',
    hemiIntensity: 0.52,
    rimColor: '#5c729e',
    rimIntensity: 0.4,
    nightFactor: 0.52,
    exposure: 0.96,
  },
  {
    hour: 20.0,
    skyTop: '#0d172e',
    skyMid: '#233252',
    skyHorizon: '#3c435c',
    fogColor: '#252d40',
    fogNear: 195,
    fogFar: 630,
    sunColor: '#8ba4d6',
    sunIntensity: 0.55,
    hemiSky: '#3b4e78',
    hemiGround: '#22241f',
    hemiIntensity: 0.46,
    rimColor: '#4c6596',
    rimIntensity: 0.34,
    nightFactor: 0.92,
    exposure: 0.94,
  },
  {
    hour: 22.0,
    skyTop: '#060a16',
    skyMid: '#0f1830',
    skyHorizon: '#17233a',
    fogColor: '#121b2d',
    fogNear: 195,
    fogFar: 640,
    sunColor: '#9fb8e8',
    sunIntensity: 0.42,
    hemiSky: '#28395c',
    hemiGround: '#1a1e18',
    hemiIntensity: 0.42,
    rimColor: '#4c6596',
    rimIntensity: 0.28,
    nightFactor: 1.0,
    exposure: 0.92,
  },
  {
    hour: 24,
    skyTop: '#060a16',
    skyMid: '#0f1830',
    skyHorizon: '#17233a',
    fogColor: '#121b2d',
    fogNear: 195,
    fogFar: 640,
    sunColor: '#9fb8e8',
    sunIntensity: 0.42,
    hemiSky: '#28395c',
    hemiGround: '#1a1e18',
    hemiIntensity: 0.42,
    rimColor: '#4c6596',
    rimIntensity: 0.28,
    nightFactor: 1.0,
    exposure: 0.92,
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
