import React from 'react';
import {C} from '../lib/theme';
import type {Mood} from '../lib/timeline';

const INK = {stroke: C.ink, strokeWidth: 2.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const Eyes: React.FC<{mood: Mood; t: number; look: number}> = ({mood, t, look}) => {
  const one = (cx: number, side: number) => {
    if (mood === 'happy' || (mood === 'wink' && side > 0)) return <path d={`M${cx - 7} -39q7-9 14 0`} fill="none" {...INK} strokeWidth={3.2} />;
    if (mood === 'star') return <path transform={`translate(${cx} -42) scale(${1 + 0.12 * Math.sin(t * 20)})`} d="M0-10L2.6-2.6L10 0L2.6 2.6L0 10L-2.6 2.6L-10 0L-2.6-2.6z" fill="#f7cf53" {...INK} strokeWidth={1.8} />;
    const r = mood === 'wow' ? 10 : 8.5;
    const blink = mood === 'normal' && t % 2.3 > 2.2 ? 0.1 : 1;
    return (
      <g>
        <ellipse cx={cx} cy={-42} rx={r} ry={r * blink} fill="#fff" {...INK} strokeWidth={2} />
        {blink === 1 && <circle cx={cx + look * 3} cy={mood === 'puzzled' ? -45 : -41} r={mood === 'wow' ? 2.8 : 4.4} fill={C.ink} />}
        {mood === 'angry' && <path d={`M${cx - 8 * side} -50L${cx + 9 * side} -58`} {...INK} strokeWidth={3.6} />}
      </g>
    );
  };
  return <g>{one(-12, -1)}{one(12, 1)}</g>;
};

export type HeroProps = {
  x: number; y: number; squash?: number; rot?: number; scale?: number; mood: Mood; t: number;
  armsUp?: number; look?: number; shades?: {p: number; up: boolean} | null; hideRight?: boolean; wave?: boolean;
};

/**
 * "阿卷": an original film-canister character. Local origin is the feet baseline.
 * Cream label, mint barrel, dark end caps, and film-strip arms with yellow mittens.
 */
export const HeroBody: React.FC<HeroProps> = ({x, y, squash = 0, rot = 0, scale = 1, mood, t, armsUp = 0, look = 0, shades, hideRight, wave}) => {
  const sx = scale * (1 + squash), sy = scale * (1 - squash);
  const w = Math.sin(t * 12) * 5;
  const arm = (s: 1 | -1) => {
    const up = wave && s > 0 ? 1 : armsUp;
    const ex = s * (44 + up * 4) + (up ? w * s : 0), ey = up ? -66 : -16;
    const d = `M${s * 27} -32Q${s * 42} ${up ? -34 : -32} ${ex} ${ey}`;
    return (
      <g key={s}>
        <path d={d} fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <path d={d} fill="none" stroke="#efe9dc" strokeWidth={4.4} strokeDasharray="3.4 3.4" />
        <circle cx={ex} cy={ey} r={7} fill={C.yellow} {...INK} strokeWidth={2} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy})`}>
      {arm(-1)}{!hideRight && arm(1)}
      <path d="M-20-8v5q0 4-6 4h16q4 0 4-4v-5zM20-8v5q0 4 6 4h-16q-4 0-4-4v-5z" fill={C.yellow} {...INK} />
      <rect x={-27} y={-68} width={54} height={60} rx={7} fill="#86cdb0" {...INK} />
      <path d="M-27-60H27V-26H-27z" fill="#fbf3df" {...INK} strokeWidth={2} />
      <path d="M-19-19h26M-19-14h14" stroke={C.tealDark} strokeWidth={2} strokeLinecap="round" />
      <circle cx={17} cy={-17} r={3.4} fill={C.red} />
      <rect x={-31} y={-74} width={62} height={11} rx={5} fill="#3a4356" {...INK} />
      <rect x={-31} y={-12} width={62} height={8} rx={4} fill="#3a4356" {...INK} />
      <rect x={-9} y={-84} width={18} height={11} rx={3} fill="#3a4356" {...INK} />
      <Eyes mood={mood} t={t} look={look} />
      <path d={mood === 'wow' ? 'M-3-30a3 3 0 1 0 6 0a3 3 0 1 0-6 0' : mood === 'angry' || mood === 'puzzled' ? 'M-4-30h8' : 'M-5-32q5 6 10 0'} fill="none" {...INK} />
      {shades && shades.p > 0 && (
        <g transform={`translate(0 ${(shades.up ? -68 : -43) - (1 - shades.p) * 70}) rotate(${shades.up ? -5 : 0})`}>
          <path d="M-25-6H25v5q0 9-10 9t-11-9h-8q-1 9-11 9t-10-9z" fill={C.ink} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
          <path d="M-20-2l5 5M8-2l5 5" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** long elastic film strip from the hero's shoulder to a target */
export const FilmArm: React.FC<{x0: number; y0: number; x1: number; y1: number; knife?: boolean; t: number}> = ({x0, y0, x1, y1, knife, t}) => {
  const d = Math.hypot(x1 - x0, y1 - y0);
  const sag = Math.min(46, d * 0.1);
  const path = `M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag} ${x1} ${y1}`;
  const a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  return (
    <g>
      <path d={path} fill="none" stroke={C.ink} strokeWidth={15} strokeLinecap="round" />
      <path d={path} fill="none" stroke="#5d6a84" strokeWidth={11} strokeLinecap="round" />
      <path d={path} fill="none" stroke="#f3ecdd" strokeWidth={6} strokeDasharray="9 3" strokeDashoffset={-t * 40} />
      <path d={path} fill="none" stroke="#86cdb0" strokeWidth={3} strokeDasharray="9 3" strokeDashoffset={-t * 40} />
      {knife && (
        <g transform={`translate(${x1} ${y1}) rotate(${a})`}>
          <rect x={2} y={-5} width={26} height={10} rx={3} fill={C.yellow} {...INK} />
          <path d="M28-4h18l8 8H28z" fill="#e9eef0" {...INK} />
        </g>
      )}
      <circle cx={x1} cy={y1} r={9} fill={C.yellow} {...INK} />
    </g>
  );
};
