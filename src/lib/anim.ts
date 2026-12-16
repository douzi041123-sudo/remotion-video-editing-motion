export type KF = [number, number][];
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const inOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const out = (p: number) => 1 - Math.pow(1 - p, 3);
export const linear = (p: number) => p;
/** 0→1 progress of t inside [a,b] */
export const prog = (t: number, a: number, b: number, e = inOut) => e(clamp((t - a) / (b - a)));
/** piecewise keyframes: [[time, value], ...] */
export const kf = (t: number, keys: KF, e = inOut) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i];
    if (t <= t1) {
      const [t0, v0] = keys[i - 1];
      return lerp(v0, v1, e(clamp((t - t0) / (t1 - t0))));
    }
  }
  return keys[keys.length - 1][1];
};
/** springy 0→1 with overshoot */
export const pop = (t: number, at: number) => {
  const u = t - at;
  return u <= 0 ? 0 : 1 - Math.exp(-11 * u) * Math.cos(17 * u);
};
/** decaying impulse, used for hits and screen shake */
export const hit = (t: number, at: number, k = 9) => (t < at ? 0 : Math.exp(-k * (t - at)));
export const between = (t: number, a: number, b: number) => t >= a && t < b;
/** deterministic pseudo random */
export const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
