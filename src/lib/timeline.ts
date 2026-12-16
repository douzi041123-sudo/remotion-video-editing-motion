import {between, clamp, hit, kf, lerp, linear, prog} from './anim';
import type {KF} from './anim';

/** All times are seconds on the 30 s master clock. Coordinates are world px (1280x720). */
export const FPS = 30;
export const DURATION = 900;
export const PX_PER_SEC = 71.8;
export const T0 = 98; // x of 0:00 on the ruler
export const BEAT = 0.5; // 120 BPM

// ---------------------------------------------------------------- camera
const CAM: [number, number, number, number][] = [
  // time, scale, tx, ty
  [0, 1, 0, 0], [2.25, 1, 0, 0], [2.55, 1.087, -1, -50], [5.2, 1.087, -1, -50],
  [5.6, 1.12, 3, -67], [5.85, 1.12, 3, -67], [6.25, 1.295, -28, -174], [7.75, 1.295, -28, -174],
  [8.2, 1.18, -13, -80], [8.8, 1.2, -8, -81], [9.15, 1.245, 9, -67], [12.4, 1.245, 9, -67],
  [12.75, 1.31, -160, -60], [15.45, 1.31, -160, -60], [15.75, 1.26, -197, -11],
  [16.2, 1.355, -498, 7], [19.55, 1.355, -498, 7], [20.3, 1.04, -50, -36], [23.6, 1.04, -50, -36],
  [24.1, 1.26, -368, 18], [24.95, 1.26, -368, 18], [25.6, 1.37, -519, 13], [25.95, 1.37, -519, 13],
  [26.25, 1.3, -400, 8], [26.65, 1, 0, 0],
];
const SHAKES = [6.67, 7.0, 7.52, 14.35, 17.35, 25.95];
export const camera = (t: number) => {
  const pick = (i: 1 | 2 | 3) => kf(t, CAM.map((c) => [c[0], c[i]] as [number, number]));
  const k = SHAKES.reduce((a, s) => a + hit(t, s, 8) * clamp((t - s) / 0.07), 0);
  return {
    s: pick(1) * (1 + 0.012 * k),
    x: pick(2) + Math.sin(t * 38) * 3.5 * k,
    y: pick(3) + Math.sin(t * 31) * 3 * k,
  };
};

// ---------------------------------------------------------------- clips
export type SceneId = 'night' | 'ramen' | 'shiba' | 'dance';
/** removal of the out-of-focus section: 134 px ripple delete */
export const ripple = (t: number) => 134 * prog(t, 7.75, 8.02);
const grow = (t: number, at: number) => prog(t, at, at + 0.28);
export const DROPS = [2.45, 2.95, 3.4, 3.9];
export const clips = (t: number) => {
  const r = ripple(t);
  const cut1 = t > 6.67, cut2 = t > 7.0;
  const g = DROPS.map((d) => grow(t, d));
  const base = [
    {id: 'night' as SceneId, name: '夜景.mp4', x: 95, w: 173, i: 0, label: true, grey: false},
    {id: 'ramen' as SceneId, name: '拉面.mp4', x: 268, w: 128, i: 1, label: true, grey: false},
    {id: 'ramen' as SceneId, name: '', x: 396, w: 134, i: 1, label: false, grey: true},
    {id: 'ramen' as SceneId, name: '', x: 530 - r, w: 72, i: 1, label: false, grey: false},
    {id: 'shiba' as SceneId, name: '柴犬.mov', x: 602 - r, w: 173, i: 2, label: true, grey: false},
    {id: 'dance' as SceneId, name: '阿卷蹦迪.mp4', x: 775 - r, w: 205, i: 3, label: true, grey: false},
  ];
  return base
    .filter((c) => t >= DROPS[c.i] && !(c.grey && t > 7.06))
    .map((c) => {
      const p = g[c.i];
      const origin = [95, 268, 602, 775][c.i];
      // clips land compressed and to the right, then snap out to full width
      const x = origin + (c.x - origin) * lerp(0.35, 1, p) + (1 - p) * 46;
      return {...c, x, w: c.w * lerp(0.35, 1, p), squash: Math.sin(p * Math.PI) * 0.14, cut1, cut2};
    });
};

// ---------------------------------------------------------------- playhead
const PLAY: KF = [
  [5.05, 98], [5.5, 310], [6.05, 398], [9.3, 398], [9.35, 228], [10.3, 313], [10.8, 450], [11.3, 497],
  [11.7, 650], [12.3, 690], [12.45, 520], [13.3, 553], [13.7, 562], [14.4, 580], [15.4, 624], [15.7, 658],
  [16.5, 720], [17.7, 807], [17.9, 838], [17.95, 652], [18.7, 695], [19.5, 757], [20.2, 838], [20.25, 634],
  [21, 680], [22, 755], [22.3, 775], [22.35, 630], [23, 746], [23.55, 840],
];
export const playhead = (t: number) => kf(t, PLAY, linear);
export const isPlaying = (t: number) => between(t, 5.05, 6.05) || between(t, 9.35, 23.55);
export const timecode = (t: number) => {
  const f = Math.round(t * FPS);
  const p = (n: number) => String(n).padStart(2, '0');
  return `00:00:${p(Math.floor(f / FPS))}:${p(f % FPS)}`;
};

// ---------------------------------------------------------------- phone
export type PhoneState = {a: SceneId | null; b?: SceneId; fx?: 'spin' | 'page' | 'glitch'; p: number; blur: number};
export const phone = (t: number): PhoneState => {
  const s = (a: SceneId | null, blur = 0): PhoneState => ({a, p: 0, blur});
  if (t < 2.45) return s(null);
  if (t < 5.4) return s('night');
  if (t < 5.95) return s('ramen');
  if (t < 7.08) return s('ramen', prog(t, 5.95, 6.15));
  if (t < 9.35) return s('ramen');
  if (t < 9.5) return s('night');
  if (t < 9.95) return {a: 'night', b: 'ramen', fx: 'spin', p: prog(t, 9.5, 9.95), blur: 0};
  if (t < 10.8) return s('ramen');
  if (t < 11.22) return {a: 'ramen', b: 'shiba', fx: 'page', p: prog(t, 10.8, 11.22), blur: 0};
  if (t < 11.55) return s('shiba');
  if (t < 11.95) return {a: 'shiba', b: 'dance', fx: 'glitch', p: prog(t, 11.55, 11.95, linear), blur: 0};
  if (t < 12.42) return s('dance');
  if (t < 15.55) return s('shiba');
  if (t < 26.5) return s('dance');
  if (t < 27.12) return s('night');
  if (t < 27.72) return s('ramen');
  if (t < 28.25) return s('shiba');
  return s('dance');
};

// ---------------------------------------------------------------- sliders
export const sliders = (t: number) => ({
  flash: Math.round(kf(t, [[16.2, 0], [17.0, 70]])),
  sat: Math.round(kf(t, [[17.12, 100], [17.36, 200], [18.4, 200], [18.66, 110]])),
  zoom: Math.round(kf(t, [[18.82, 0], [19.45, 60]])),
});
/** 100% rests at one third of the track; the 200% "overload" slams to the end */
export const satPos = (v: number) => (v <= 120 ? v / 300 : lerp(0.4, 1, (v - 120) / 80));
export const SLIDER_X = [1022, 1238] as const;
export const overload = (t: number) => between(t, 17.3, 18.5);
export const renderPct = (t: number) => {
  if (t < 24) return 0;
  if (t < 24.85) return Math.round(kf(t, [[24, 0], [24.3, 67], [24.7, 98]], linear));
  return t < 25.45 ? 99.9 : 99.999;
};

// ---------------------------------------------------------------- subtitle gag: typo → undo → fix
export const subtitle = (t: number): {text: string; typo: boolean} => {
  const full = '前方高能预瞥';
  if (t < 12.6) return {text: '', typo: false};
  if (t < 13.65) return {text: full.slice(0, Math.min(6, 1 + Math.floor((t - 12.6) / 0.2))), typo: false};
  if (t < 14.35) return {text: full, typo: t > 13.72};
  if (t < 14.6) return {text: '前方高能预', typo: false};
  return {text: '前方高能预警', typo: false};
};

// ---------------------------------------------------------------- hero ("阿卷", the film canister)
export type Mood = 'normal' | 'happy' | 'angry' | 'star' | 'wow' | 'wink' | 'puzzled';
const HOPS: [number, number, number, number, number][] = [
  // start, end, x, baseline y, hop height
  [1.48, 1.86, 200, 484, 0],
  [14.0, 14.28, 340, 520, 70],
  [15.28, 15.5, 480, 446, 60],
  [15.55, 15.8, 520, 446, 24],
  [16.0, 16.25, 565, 446, 26],
  [19.95, 20.3, 565, 566, 60],
  [22.28, 22.5, 652, 630, 46],
  [22.78, 23.0, 749, 630, 46],
  [23.18, 23.6, 946, 484, 120],
  [25.8, 25.95, 1120, 118, 0],
  [25.97, 26.2, 950, 484, 14],
  [26.7, 27.1, 1053, 604, 60],
];
export const hero = (t: number) => {
  let x = 200, y = -60, squash = 0;
  for (const [a, b, nx, ny, h] of HOPS) {
    if (t < a) break;
    const p = clamp((t - a) / (b - a));
    const px = x, py = y;
    x = lerp(px, nx, p);
    y = lerp(py, ny, h === 0 ? p * p : p) - 4 * h * p * (1 - p);
    squash = p < 1 ? -0.16 * Math.sin(p * Math.PI) : 0.3 * hit(t, b, 12) * Math.cos((t - b) * 26);
  }
  // key press rides the Ctrl+Z key cap
  if (between(t, 14.28, 15.28)) y += keyPress(t) * 12;
  // groove on the beat while music plays
  const dancing = between(t, 20.4, 23.1) || between(t, 27.1, 30) || between(t, 9.9, 13.6);
  if (dancing) squash += 0.07 * Math.abs(Math.sin((t / BEAT) * Math.PI));
  const rot = between(t, 25.6, 25.8) ? -14 * prog(t, 25.6, 25.75) : t >= 25.8 && t < 26.2 ? 8 : dancing ? 4 * Math.sin((t / BEAT) * Math.PI) : 0;
  return {x, y, squash, rot, scale: lerp(1, 1.62, prog(t, 26.7, 27.1))};
};
export const keyPress = (t: number) => hit(t, 14.35, 12) + hit(t, 14.6, 12);
export const mood = (t: number): Mood => {
  if (t < 1.9) return 'wow';
  if (t < 2.45) return 'star';
  if (between(t, 4.0, 5.0)) return 'happy';
  if (between(t, 6.0, 7.15)) return 'angry';
  if (between(t, 7.8, 9.0)) return 'happy';
  if (between(t, 9.6, 10.1)) return 'happy';
  if (between(t, 11.5, 12.0)) return 'wow';
  if (between(t, 12.6, 13.75)) return 'happy';
  if (between(t, 13.75, 14.25)) return 'puzzled';
  if (between(t, 14.6, 15.5)) return 'happy';
  if (between(t, 16.2, 17.6)) return 'angry';
  if (between(t, 19.5, 21.2)) return 'happy';
  if (between(t, 21.3, 21.8)) return 'star';
  if (between(t, 21.8, 23.9)) return 'happy';
  if (between(t, 24, 25)) return 'star';
  if (between(t, 25.5, 26)) return 'angry';
  if (between(t, 28.7, 29.5)) return 'wink';
  return t > 26 ? 'happy' : 'normal';
};

// ---------------------------------------------------------------- the stretchy film-strip arm
const knobX = (v: number) => lerp(SLIDER_X[0], SLIDER_X[1], v);
type Reach = {from: number; hold: number; to: number; at: (t: number) => [number, number]};
const still = (x: number, y: number) => () => [x, y] as [number, number];
const REACH: Reach[] = [
  {from: 2.08, hold: 2.22, to: 2.45, at: still(93, 146)},
  {from: 2.5, hold: 2.68, to: 2.93, at: still(213, 146)},
  {from: 2.97, hold: 3.1, to: 3.36, at: still(93, 238)},
  {from: 3.42, hold: 3.56, to: 3.86, at: still(213, 238)},
  {from: 4.75, hold: 4.98, to: 5.25, at: still(98, 412)},
  {from: 5.95, hold: 6.25, to: 7.35, at: (t) => [
    kf(t, [[6.5, 350], [6.67, 400], [6.84, 455], [7.0, 534], [7.2, 420]]),
    kf(t, [[6.5, 392], [6.67, 540], [6.84, 430], [7.0, 540], [7.2, 470]]),
  ]},
  {from: 8.82, hold: 8.98, to: 9.2, at: still(88, 132)},
  {from: 10.02, hold: 10.18, to: 10.42, at: still(212, 132)},
  {from: 11.0, hold: 11.12, to: 11.3, at: still(88, 210)},
  {from: 12.02, hold: 12.18, to: 12.6, at: (t) => [kf(t, [[12.2, 140], [12.45, 480]]), kf(t, [[12.2, 130], [12.45, 455]])]},
  {from: 16.0, hold: 16.2, to: 19.7, at: (t) => {
    const s = sliders(t);
    const wp = prog(t, 17.0, 17.12), wq = prog(t, 18.66, 18.82);
    const x = lerp(lerp(knobX(s.flash / 100), knobX(satPos(s.sat)), wp), knobX(s.zoom / 100), wq);
    return [x, lerp(lerp(152, 213, wp), 274, wq)];
  }},
  {from: 21.3, hold: 21.55, to: 21.85, at: still(1200, 582)},
  {from: 23.7, hold: 23.95, to: 24.95, at: still(1165, 30)},
];
export const reach = (t: number, sx: number, sy: number): {x: number; y: number; p: number} | null => {
  const r = REACH.find((q) => t >= q.from && t <= q.to);
  if (!r) return null;
  const back = Math.min(0.16, r.to - r.hold);
  const p = t < r.hold ? prog(t, r.from, r.hold) : 1 - prog(t, r.to - back, r.to);
  const [tx, ty] = r.at(t);
  return {x: lerp(sx + 14, tx, p), y: lerp(sy + 4, ty, p), p};
};
