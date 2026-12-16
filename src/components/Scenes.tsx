import React from 'react';
import {C, BLACK} from '../lib/theme';
import {rnd} from '../lib/anim';
import type {SceneId} from '../lib/timeline';
import {HeroBody} from './Hero';

/** Every "footage" scene is drawn in a 185 x 287 phone-screen space and reused for thumbnails. */
const S = {stroke: C.ink, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const BUILD = [[0, 150, 26], [24, 178, 22], [44, 134, 28], [70, 168, 24], [92, 120, 30], [120, 160, 24], [142, 140, 26], [166, 172, 24]];
const Night: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={185} height={287} fill="#2f3472" />
    <rect y={110} width={185} height={80} fill="#4a4b93" opacity={0.6} />
    {[...Array(16)].map((_, i) => (
      <circle key={i} cx={rnd(i) * 185} cy={rnd(i + 40) * 130} r={0.8 + rnd(i + 9) * 1.2} fill="#fff" opacity={0.45 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />
    ))}
    <path d="M140 52a24 24 0 1 0 14 40a20 20 0 1 1-14-40z" fill="#f4c95a" {...S} />
    <path d={`M${48 + ((t * 40) % 60)} ${50 + ((t * 18) % 27)}l-22-10`} stroke="#fff" strokeWidth={2} opacity={0.8} strokeLinecap="round" />
    {BUILD.map(([x, y, w], i) => (
      <g key={i}>
        <rect x={x} y={y} width={w} height={290 - y} fill={i % 2 ? '#252a5c' : '#1b2049'} stroke="#14183a" strokeWidth={1.5} />
        {[...Array(18)].map((_, k) => rnd(i * 31 + k) > 0.45 && (
          <rect key={k} x={x + 4 + (k % 3) * 7} y={y + 10 + Math.floor(k / 3) * 17} width={4} height={7} fill="#f6cf5f" opacity={rnd(i * 7 + k + Math.floor(t * 2)) > 0.12 ? 1 : 0.2} />
        ))}
      </g>
    ))}
  </g>
);

const Ramen: React.FC<{t: number}> = ({t}) => {
  const lift = Math.sin(t * 3.2) * 5;
  return (
    <g>
      <rect width={185} height={287} fill="#f2d083" />
      <rect y={205} width={185} height={82} fill="#d99a55" />
      <path d="M0 205H185M0 236H185M0 264H185" stroke="#b97a3c" strokeWidth={1.5} />
      <rect width={185} height={34} fill="#34498f" {...S} />
      {[46, 92, 138].map((x) => <path key={x} d={`M${x} 2V34`} stroke={C.ink} strokeWidth={1.5} />)}
      <text x={69} y={25} fontSize={20} fontFamily={BLACK} fontWeight={900} fill="#fff" textAnchor="middle">拉</text>
      <text x={115} y={25} fontSize={20} fontFamily={BLACK} fontWeight={900} fill="#fff" textAnchor="middle">面</text>
      <circle cx={23} cy={18} r={5} fill="#fff" /><circle cx={162} cy={18} r={5} fill="#fff" />
      {[70, 92, 114].map((x, i) => (
        <path key={x} d={`M${x} ${92 - ((t * 14 + i * 9) % 18)}q-7-9 0-18t0-18`} fill="none" stroke="#fff" strokeWidth={3} opacity={0.5} strokeLinecap="round" />
      ))}
      <ellipse cx={92} cy={152} rx={68} ry={19} fill="#fff7e8" {...S} />
      <ellipse cx={92} cy={152} rx={59} ry={14} fill="#c9752e" />
      {[...Array(6)].map((_, i) => <path key={i} d={`M${50 + i * 9} 153q10-9 22 0t20 1`} fill="none" stroke="#f7dc8d" strokeWidth={3} />)}
      {[0, 4, 8].map((d) => <path key={d} d={`M${100 + d} ${112 + lift}q-5 20 0 42`} fill="none" stroke="#f7dc8d" strokeWidth={3} />)}
      <ellipse cx={58} cy={149} rx={14} ry={8} fill="#fff" {...S} /><circle cx={58} cy={149} r={4.6} fill="#f0a02d" />
      <rect x={118} y={131} width={17} height={21} rx={2} fill="#2c4b3c" {...S} />
      <circle cx={90} cy={156} r={8} fill="#fff" {...S} /><path d="M86 156q4-6 7 0t-4 2" fill="none" stroke="#e5799a" strokeWidth={2} />
      <path d={`M96 ${116 + lift}L172 64M104 ${121 + lift}L180 76`} stroke="#6d3c24" strokeWidth={4.5} strokeLinecap="round" />
      <path d="M24 154q4 54 44 62h48q40-8 44-62q-12 18-68 18t-68-18z" fill="#fff" {...S} />
      <path d="M34 178q58 22 116 0" fill="none" stroke={C.red} strokeWidth={8} strokeDasharray="6 4" />
      <path d="M50 204q42 10 84 0" fill="none" stroke={C.red} strokeWidth={2.5} />
    </g>
  );
};

const Shiba: React.FC<{t: number; blink?: boolean}> = ({t, blink}) => {
  const tilt = Math.sin(t * Math.PI * 2) * 4;
  const wag = Math.sin(t * Math.PI * 4) * 14;
  return (
    <g>
      <rect width={185} height={287} fill="#b9e2d6" />
      {[...Array(40)].map((_, i) => <circle key={i} cx={(i % 6) * 34 + (Math.floor(i / 6) % 2) * 17} cy={Math.floor(i / 6) * 42 + 12} r={2} fill="#fff" opacity={0.6} />)}
      <g transform={`rotate(${wag} 140 235)`}><path d="M136 240q42-4 34-36q-18-12-24 8" fill="none" stroke={C.ink} strokeWidth={19} strokeLinecap="round" /><path d="M136 240q42-4 34-36q-18-12-24 8" fill="none" stroke="#dd8e45" strokeWidth={15} strokeLinecap="round" /></g>
      <path d="M42 290q-2-76 50-76t52 76z" fill="#dd8e45" {...S} />
      <path d="M66 290q-4-58 26-58t28 58z" fill="#fff8ee" />
      <g transform={`rotate(${tilt} 92 200)`}>
        <path d="M48 112L46 62L84 92zM136 112L138 62L100 92z" fill="#dd8e45" {...S} />
        <path d="M54 96l-2-22 18 16zM130 96l2-22-18 16z" fill="#f4c3a5" />
        <path d="M92 84c44 0 60 32 60 60c0 34-32 48-60 48s-60-14-60-48c0-28 16-60 60-60z" fill="#dd8e45" {...S} />
        <path d="M92 142c16-16 52-6 52 16c-8 24-34 30-52 30s-44-6-52-30c0-22 36-32 52-16z" fill="#fff8ee" />
        <ellipse cx={66} cy={116} rx={6} ry={4} fill="#fff8ee" /><ellipse cx={118} cy={116} rx={6} ry={4} fill="#fff8ee" />
        {blink ? <path d="M58 138q8-9 16 0M110 138q8-9 16 0" fill="none" {...S} strokeWidth={3.4} /> : <g><circle cx={66} cy={136} r={5.4} fill={C.ink} /><circle cx={118} cy={136} r={5.4} fill={C.ink} /><circle cx={68} cy={134} r={1.8} fill="#fff" /><circle cx={120} cy={134} r={1.8} fill="#fff" /></g>}
        <ellipse cx={48} cy={156} rx={8} ry={5} fill="#f3a5a0" opacity={0.8} /><ellipse cx={136} cy={156} rx={8} ry={5} fill="#f3a5a0" opacity={0.8} />
        <ellipse cx={92} cy={150} rx={6} ry={4.4} fill={C.ink} />
        <path d="M92 154v6q-8 9-15 1M92 160q8 9 15 1" fill="none" {...S} strokeWidth={2.6} />
      </g>
      <path d="M56 208q36 18 72 0" fill="none" stroke={C.red} strokeWidth={8} strokeLinecap="round" /><circle cx={92} cy={220} r={6} fill="#f1c34c" {...S} />
      {[0, 1].map((i) => {
        const u = (t * 0.7 + i * 0.5) % 1;
        return <path key={i} transform={`translate(${i ? 150 : 28} ${92 - u * 40}) scale(${0.8 + u * 0.5})`} opacity={1 - u * 0.6} d="M0 6C-14-4-8-14 0-7C8-14 14-4 0 6z" fill="#ee7ea0" {...S} />;
      })}
    </g>
  );
};

const FLOOR = ['#4b5fc0', '#e7bd58', '#5ab1a9', '#8a66c9', '#3a4797', '#d9708f'];
const Dance: React.FC<{t: number; flash: number}> = ({t, flash}) => {
  const beat = t / 0.5;
  const b = Math.abs(Math.sin(beat * Math.PI));
  return (
    <g>
      <rect width={185} height={200} fill="#6b59ad" />
      <rect y={96} width={185} height={104} fill="#a76fb4" opacity={0.55} />
      {[-46, -16, 18, 48].map((a, i) => <path key={i} transform={`rotate(${a + Math.sin(t * 1.6 + i) * 9} 92 48)`} d="M92 48L70 250H114z" fill="#ffe3ff" opacity={0.1 + 0.22 * flash * (Math.floor(beat + i) % 2)} />)}
      <rect y={198} width={185} height={90} fill="#2b3270" />
      {[0, 1, 2, 3].map((r) => [...Array(7)].map((_, c) => {
        const y0 = 198 + [0, 14, 34, 60][r], y1 = 198 + [14, 34, 60, 92][r];
        const sx = (x: number, y: number) => 92 + (x - 3.5) * (26 + (y - 198) * 0.5);
        return <path key={`${r}-${c}`} d={`M${sx(c, y0)} ${y0}L${sx(c + 1, y0)} ${y0}L${sx(c + 1, y1)} ${y1}L${sx(c, y1)} ${y1}z`} fill={FLOOR[Math.floor(rnd(r * 17 + c + Math.floor(beat) * 5) * 6)]} stroke="#20265c" strokeWidth={1.2} opacity={0.85} />;
      }))}
      <path d="M92 0V28" stroke={C.ink} strokeWidth={2} />
      <circle cx={92} cy={46} r={19} fill="#dfe0f2" {...S} />
      {[...Array(14)].map((_, i) => <rect key={i} x={78 + (i % 4) * 7.4} y={33 + Math.floor(i / 4) * 7.4} width={6} height={6} fill={['#fff', '#b9bde4', '#f2d06b', '#9aa3dd'][Math.floor(rnd(i + Math.floor(t * 8)) * 4)]} />)}
      {[...Array(7)].map((_, i) => {
        const o = Math.abs(Math.sin(t * 5 + i * 1.7));
        return <path key={i} transform={`translate(${18 + rnd(i + 3) * 150} ${30 + rnd(i + 70) * 165}) scale(${0.5 + o * 0.6})`} opacity={0.3 + o * 0.7} d="M0-7L1.8-1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8-1.8z" fill={i % 3 ? '#fff' : '#f4d267'} />;
      })}
      <HeroBody x={92} y={240 - b * 9} squash={0.12 * (1 - b)} rot={Math.sin(beat * Math.PI) * 7} scale={1.06} mood="happy" t={t} armsUp={1} />
    </g>
  );
};

export const Scene: React.FC<{id: SceneId; t: number; flash?: number}> = React.memo(({id, t, flash = 0.4}) => {
  if (id === 'night') return <Night t={t} />;
  if (id === 'ramen') return <Ramen t={t} />;
  if (id === 'shiba') return <Shiba t={t} blink={t % 1.5 > 0.75} />;
  return <Dance t={t} flash={flash} />;
});

const CROP: Record<SceneId, string> = {night: '0 44 185 130', ramen: '2 62 181 160', shiba: '12 56 160 150', dance: '10 130 165 130'};
/** cropped scene used for media thumbnails and filmstrip tiles */
export const Crop: React.FC<{id: SceneId; x: number; y: number; w: number; h: number; t?: number}> = ({id, x, y, w, h, t = 0.3}) => (
  <svg x={x} y={y} width={w} height={h} viewBox={CROP[id]} preserveAspectRatio="xMidYMid slice"><Scene id={id} t={t} /></svg>
);
