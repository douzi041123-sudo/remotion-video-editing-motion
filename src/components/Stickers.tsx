import React from 'react';
import {BLACK, C, HAND} from '../lib/theme';
import {lerp, pop, prog, rnd} from '../lib/anim';

/** chunky outlined lettering with a hard drop shadow */
export const Sticker: React.FC<{text: string; x: number; y: number; size: number; fill: string; anchor?: 'start' | 'middle'; w?: number; chars?: number}> = ({text, x, y, size, fill, anchor = 'middle', w, chars}) => {
  const p = {x, y, textAnchor: anchor, fontFamily: BLACK, fontWeight: 900, fontSize: size, strokeLinejoin: 'round' as const, ...(w && chars ? {textLength: (w * [...text].length) / chars} : {})};
  return <g>
    <text {...p} dx={size * 0.06} dy={size * 0.09} fill={C.ink} stroke={C.ink} strokeWidth={size * 0.3}>{text}</text>
    <text {...p} fill={fill} stroke={C.ink} strokeWidth={size * 0.22} paintOrder="stroke">{text}</text>
  </g>;
};
export const Pop: React.FC<{t: number; from: number; to: number; x: number; y: number; rot?: number; text: string; size: number; fill: string; rays?: boolean}> = ({t, from, to, x, y, rot = -6, text, size, fill, rays}) => {
  if (t < from || t > to) return null;
  const s = pop(t, from) * (1 - prog(t, to - 0.14, to));
  const r = prog(t, from, from + 0.35);
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {rays && [...Array(9)].map((_, i) => <path key={i} transform={`rotate(${i * 40 + 12}) scale(1 .62)`} d={`M${lerp(60, 104, r)} 0H${lerp(84, 116, r)}`} stroke={C.ink} strokeWidth={3.4} strokeLinecap="round" opacity={1 - r * 0.5} />)}
    <Sticker text={text} x={0} y={size * 0.35} size={size} fill={fill} />
  </g>;
};
export const Bubble: React.FC<{t: number; from: number; to: number; x: number; y: number; text: string; size?: number}> = ({t, from, to, x, y, text, size = 24}) => {
  if (t < from || t > to) return null;
  const w = [...text].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 1 : 0.55), 0) * size + 26, h = size + 20;
  return <g transform={`translate(${x} ${y}) scale(${pop(t, from) * (1 - prog(t, to - 0.12, to))})`}>
    <path d={`M${-w / 2 + 10} ${-h - 14}H${w / 2 - 10}q10 0 10 10V-24q0 10-10 10H8L0 0L-8-14H${-w / 2 + 10}q-10 0-10-10V${-h - 4}q0-10 10-10z`} fill="#fff" stroke={C.ink} strokeWidth={2.6} strokeLinejoin="round" />
    <text x={0} y={-14 - h / 2 + size * 0.36} fontFamily={HAND} fontSize={size} fill={C.ink} textAnchor="middle">{text}</text>
  </g>;
};
export const Dust: React.FC<{t: number; at: number; x: number; y: number; s?: number}> = ({t, at, x, y, s = 1}) => {
  const p = prog(t, at, at + 0.5);
  if (t < at || p >= 1) return null;
  return <g opacity={1 - p * p}>{[-1, 1].map((d) => [0, 1, 2].map((i) => <circle key={`${d}${i}`} cx={x + d * s * (14 + i * 9 + p * (26 + i * 10))} cy={y - 4 - i * 3 * p * s} r={s * (9 - i * 2) * (1 - p * 0.4)} fill="#fff" stroke={C.ink} strokeWidth={2} />))}</g>;
};
export const Confetti: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => {
  const u = t - at;
  if (u < 0) return null;
  return <g>{[...Array(46)].map((_, i) => {
    const a = rnd(i) * Math.PI * 2, v = 120 + rnd(i + 50) * 420, drag = (1 - Math.exp(-2.6 * u)) / 2.6;
    const px = x + Math.cos(a) * v * drag + Math.sin(u * 3 + i) * 8, py = y + Math.sin(a) * v * drag * 0.8 + 34 * u * u + 20 * u;
    if (py > 740) return null;
    return <rect key={i} x={-4} y={-2.5} width={8} height={5} transform={`translate(${px} ${py}) rotate(${u * 260 * (rnd(i + 9) - 0.5) + i * 40}) scale(1 ${0.3 + Math.abs(Math.cos(u * 5 + i))})`} fill={[C.teal, C.yellow, C.red, C.lavDark, C.green][i % 5]} stroke={C.ink} strokeWidth={1} />;
  })}</g>;
};
