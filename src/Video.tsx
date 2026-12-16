import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, HAND} from './lib/theme';
import {between, clamp, hit, kf, lerp, out, pop, prog, rnd} from './lib/anim';
import {camera, hero, keyPress, mood, overload, reach, type SceneId} from './lib/timeline';
import {AdjustPanel, CodeIntro, FxIcon, LeftPanel, Timeline, TopBar, Transport} from './components/Ui';
import {Phone} from './components/Phone';
import {FilmArm, HeroBody} from './components/Hero';
import {Crop} from './components/Scenes';
import {Bubble, Confetti, Dust, Pop} from './components/Stickers';

export type Props = {heroName: string; fileName: string; noteLead: string; noteTitle: string; handle: string; tags: string; withAudio: boolean};

const DRAGS: [SceneId, number, number, number][] = [['night', 2.22, 2.45, 160], ['ramen', 2.68, 2.95, 310], ['shiba', 3.1, 3.4, 640], ['dance', 3.56, 3.9, 815]];
const THUMB: Record<SceneId, [number, number]> = {night: [93, 138], ramen: [213, 138], shiba: [93, 230], dance: [213, 230]};
const THROWS: [number, number, number, number, number, number][] = [
  // icon, pick time, land time, from x, from y, landing x
  [0, 8.98, 9.36, 88, 137, 268], [1, 10.2, 10.72, 212, 137, 468], [2, 11.14, 11.46, 88, 221, 641],
];

const Trash: React.FC<{t: number}> = ({t}) => {
  if (!between(t, 6.95, 8.2)) return null;
  const y = 690 + 240 * (1 - pop(t, 6.95)) + 260 * prog(t, 7.95, 8.18);
  const open = kf(t, [[7.02, 0], [7.14, 1], [7.42, 1], [7.52, 0]]);
  return <g transform={`translate(467 ${y}) scale(${1 + 0.1 * hit(t, 7.52, 10)} ${1 - 0.1 * hit(t, 7.52, 10)})`} stroke={C.ink} strokeWidth={3} strokeLinejoin="round">
    <path d="M-44-108H44L36 0H-36z" fill="#a9b0b2" /><path d="M-24-96l4 84M0-96v84M24-96l-4 84" strokeWidth={2.4} /><path d="M-41-74H41M-37-30H37" strokeWidth={2} opacity={0.5} />
    <g transform={`rotate(${open * 68} 46 -110)`}><path d="M-50-108q50-22 100 0z" fill="#c3c9ca" /><path d="M-10-119q10-12 20 0" fill="none" /></g>
  </g>;
};

const Key: React.FC<{t: number}> = ({t}) => {
  if (!between(t, 13.9, 15.8)) return null;
  const y = 606 + 200 * (1 - pop(t, 13.9)) + 240 * prog(t, 15.5, 15.75), d = clamp(keyPress(t)) * 12;
  return <g transform={`translate(345 ${y})`} stroke={C.ink} strokeWidth={3} strokeLinejoin="round">
    <rect x={-87} y={-82} width={174} height={98} rx={14} fill="#bfb8ab" /><g transform={`translate(0 ${d})`}><path d="M-87-76q0-14 14-14H73q14 0 14 14V-10H-87z" fill="#d9d3c6" /><rect x={-71} y={-86} width={142} height={68} rx={10} fill="#fffdf8" /><text x={0} y={-40} fontFamily="'Noto Sans SC'" fontWeight={900} fontSize={33} textAnchor="middle" fill={C.ink} stroke="none">Ctrl+Z</text></g>
  </g>;
};

const Stamp: React.FC<{t: number}> = ({t}) => {
  if (!between(t, 14.72, 15.6)) return null;
  const s = lerp(2.2, 1, prog(t, 14.72, 14.84, out));
  return <g transform={`translate(868 206) rotate(-9) scale(${s})`} opacity={prog(t, 14.72, 14.8) * (1 - prog(t, 15.42, 15.6)) * 0.85} fill="none" stroke={C.green}>
    <rect x={-84} y={-38} width={168} height={76} rx={6} strokeWidth={5} /><rect x={-76} y={-30} width={152} height={60} rx={4} strokeWidth={2} /><text y={16} textAnchor="middle" fontFamily="'Noto Sans SC'" fontWeight={900} fontSize={42} fill={C.green} stroke="none">已修正</text>
  </g>;
};

const Note: React.FC<Pick<Props, 'noteLead' | 'noteTitle' | 'heroName'> & {t: number}> = ({t, noteLead, noteTitle, heroName}) => {
  if (t < 26.6) return null;
  const type = (s: string, a: number, b: number) => [...s].slice(0, Math.round([...s].length * prog(t, a, b, (p) => p))).join('');
  return <g transform={`translate(${lerp(-420, 0, pop(t, 26.6))} 0) rotate(-1 224 330)`}>
    <rect x={51} y={177} width={360} height={324} rx={5} fill={C.ink} opacity={0.13} /><rect x={43} y={169} width={360} height={324} rx={5} fill="#fffdf8" stroke={C.ink} strokeWidth={3} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M62 ${236 + i * 52}H384`} stroke="#e9e3d8" strokeWidth={2} />)}
    <rect x={172} y={156} width={98} height={25} fill={C.yellow} opacity={0.85} transform="rotate(-2 220 168)" />
    <text x={74} y={252} fontFamily={HAND} fontSize={33} fill={C.ink}>{type(noteLead, 27.25, 27.9)}</text>
    <text x={74} y={356} fontFamily={HAND} fontSize={Math.min(70, 290 / Math.max(3, [...noteTitle].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 1 : 0.56), 0)))} fill={C.ink} stroke={C.ink} strokeWidth={1.8}>{type(noteTitle, 28.15, 28.65)}</text>
    <path d="M68 384q150-14 306-4" fill="none" stroke={C.red} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - prog(t, 28.72, 28.95)} opacity={t > 28.72 ? 1 : 0} />
    <text x={366} y={448} fontFamily={HAND} fontSize={30} textAnchor="end" fill={C.ink}>{type(`— ${heroName}！`, 29.02, 29.3)}</text>
  </g>;
};

const World: React.FC<Props & {t: number}> = ({t, ...p}) => {
  const h = hero(t), sh = [h.x + 24 * h.scale, h.y - 34 * h.scale];
  const arm = reach(t, sh[0], sh[1]);
  const end = prog(t, 26.55, 27.0);
  const big = prog(t, 26.45, 26.85);
  const ps = lerp(1, 1.52, big) * (1 + 0.025 * Math.sin(big * Math.PI * 2) + (t > 27 ? 0.012 * hit(t % 0.5, 0, 9) : 0));
  const dim = {opacity: 1 - 0.72 * end};
  const grey = prog(t, 7.05, 7.44);
  return <g>
    <rect x={10} y={-2} width={1260} height={716} rx={16} fill="none" stroke={C.ink} strokeWidth={2.4} opacity={prog(t, 0.8, 1) * dim.opacity} />
    <g style={dim}><TopBar t={t} file={p.fileName} /><LeftPanel t={t} /><AdjustPanel t={t} /><Timeline t={t} /><Transport t={t} /></g>
    {t > 1.05 && <g transform={`translate(${lerp(648, 597, big)} ${lerp(213, 363, big)}) rotate(${-3 * Math.sin(big * Math.PI)}) scale(${ps * lerp(0.6, 1, pop(t, 1.05))}) translate(-101.5 -152.5)`} opacity={prog(t, 1.05, 1.15)}><Phone t={t} feed={end} handle={p.handle} tags={p.tags} /></g>}

    {/* knife gag */}
    {[[6.67, 396], [7.0, 530]].map(([at, x]) => between(t, at, at + 0.2) && <path key={at} d={`M${x + 12} 462Q${x - 20} 517 ${x - 4} 578Q${x - 34} 517 ${x + 12} 462z`} fill="#fff" stroke={C.ink} strokeWidth={2} opacity={1 - prog(t, at + 0.08, at + 0.2)} />)}
    <Trash t={t} />
    {between(t, 7.05, 7.46) && <g transform={`translate(${463 + 4 * grey} ${517 - 150 * Math.sin(grey * Math.PI) + 90 * grey}) rotate(${-200 * grey}) scale(${1 - 0.6 * grey})`}><g filter="url(#grey)"><Crop id="ramen" x={-67} y={-35} w={134} h={70} /></g><rect x={-67} y={-35} width={134} height={70} rx={7} fill="#555" fillOpacity={0.35} stroke={C.ink} strokeWidth={3} /></g>}
    <Key t={t} />

    {/* dragged media cards */}
    {DRAGS.map(([id, a, b, dx]) => { if (!between(t, a, b)) return null; const q = prog(t, a, b, (v) => v * v); const [x, y] = THUMB[id]; return <g key={id} transform={`translate(${lerp(x, dx, q)} ${lerp(y, 505, q) - 90 * Math.sin(q * Math.PI)}) rotate(${Math.sin(q * Math.PI) * 26})`}><Crop id={id} x={-52} y={-31} w={104} h={62} /><rect x={-52} y={-31} width={104} height={62} rx={6} fill="none" stroke={C.ink} strokeWidth={3} /></g>; })}

    <ellipse cx={h.x} cy={h.y + 2} rx={34 * h.scale} ry={4 * h.scale} fill={C.ink} opacity={t > 1.8 ? 0.14 : 0} />
    {arm && <FilmArm x0={sh[0]} y0={sh[1]} x1={arm.x} y1={arm.y} knife={between(t, 6.0, 7.3)} t={t} />}
    {t > 1.45 && <HeroBody x={h.x} y={h.y} squash={h.squash} rot={h.rot} scale={h.scale} mood={mood(t)} t={t} armsUp={t < 1.86 || between(t, 20.4, 21.2) || between(t, 21.9, 23.6) || between(t, 26, 26.9) ? 1 : 0} look={arm ? (arm.x > h.x ? 1 : -1) : t > 4 && t < 16 ? 0.6 : 0} shades={t > 17.55 ? {p: pop(t, 17.55), up: t > 18.55} : null} hideRight={!!arm} wave={t > 28.3} />}

    {/* transition icons thrown at the cuts, with dotted trails */}
    {THROWS.map(([i, a, b, x, y, tx]) => { if (!between(t, a, b)) return null; const at = (q: number): [number, number] => [lerp(x, tx, q), lerp(y, 517, q) - 130 * Math.sin(q * Math.PI)]; const q = prog(t, a, b, (v) => v); const [cx, cy] = at(q); return <g key={i}>{[1, 2, 3, 4, 5, 6].map((k) => { const u = q - k * 0.07; if (u < 0) return null; const [px, py] = at(u); return <circle key={k} cx={px} cy={py} r={2.6} fill={C.ink} opacity={1 - k * 0.14} />; })}<g transform={`translate(${cx} ${cy}) rotate(${q * 500})`}><circle r={16} fill="#fff" stroke={C.ink} strokeWidth={2.6} /><g transform="scale(.7)"><FxIcon i={i} /></g></g></g>; })}

    {([[1.86, 200, 484], [2.5, 190, 552], [3.0, 400, 552], [3.45, 690, 552], [3.95, 880, 552], [8.02, 396, 552], [12.5, 520, 474], [15.5, 480, 446], [15.8, 520, 446], [20.3, 565, 566], [22.5, 652, 630], [23.0, 749, 630], [23.6, 946, 484], [26.2, 950, 484], [27.1, 1053, 604]] as const).map(([at, x, y]) => <Dust key={at} t={t} at={at} x={x} y={y} s={at > 27 ? 1.5 : 1} />)}

    <Stamp t={t} />
    <Bubble t={t} from={2.0} to={2.95} x={h.x + 8} y={h.y - 90} text="开工！" size={27} />
    <Bubble t={t} from={6.1} to={6.62} x={466} y={478} text="这段在发呆 zzz" size={17} />
    <Bubble t={t} from={8.06} to={8.6} x={h.x + 18} y={h.y - 90} text="清爽！" size={25} />
    <Bubble t={t} from={17.98} to={18.55} x={h.x} y={h.y - 90} text="……太亮了" size={19} />
    <Bubble t={t} from={19.62} to={20.2} x={h.x} y={h.y - 90} text="稳了" size={25} />
    <Bubble t={t} from={25.05} to={25.55} x={h.x} y={h.y - 88} text="……" size={22} />
    {between(t, 13.8, 14.25) && <text x={200} y={372 - 10 * Math.abs(Math.sin(t * 12))} fontFamily="'Noto Sans SC'" fontWeight={900} fontSize={46} textAnchor="middle" fill={C.yellow} stroke={C.ink} strokeWidth={8} paintOrder="stroke">?</text>}
    <Pop t={t} from={6.64} to={7.2} x={430} y={412} text="唰!" size={44} fill="#f2a5b4" />
    <Pop t={t} from={6.97} to={7.5} x={590} y={420} rot={8} text="唰!" size={44} fill="#f2a5b4" />
    <Pop t={t} from={7.52} to={8.1} x={612} y={642} text="哐当!" size={44} fill="#f3c344" rays />
    <Pop t={t} from={9.45} to={10.5} x={414} y={322} text="空心入网!" size={38} fill={C.teal} />
    <Pop t={t} from={14.15} to={14.95} x={352} y={398} text="撤销!" size={34} fill={C.teal} />
    <Pop t={t} from={17.3} to={18.0} x={872} y={88} rot={-5} text="饱和度:拉满" size={38} fill="#f0609a" />
    <Pop t={t} from={21.75} to={22.65} x={290} y={424} text="卡点!" size={40} fill={C.teal} />
    <Pop t={t} from={25.96} to={26.5} x={905} y={300} rot={-8} text="BONK!" size={56} fill="#f3c344" rays />
    <Pop t={t} from={26.06} to={26.95} x={944} y={112} rot={5} text="叮!" size={48} fill="#69bd84" />
    <Confetti t={t} at={25.98} x={1157} y={34} />
    <Note t={t} noteLead={p.noteLead} noteTitle={p.noteTitle} heroName={p.heroName} />
  </g>;
};

export const EditingMotion: React.FC<Props> = (props) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = camera(t);
  const boil = (Math.floor(frame / 5) % 4) + 1; // redraw the "pencil line" every 5 frames
  const glitch = between(t, 11.55, 11.95) || between(t, 14.05, 14.2);
  const split = glitch ? 5 + rnd(Math.floor(t * 15)) * 8 : 0;
  const world = <g transform={`translate(${cam.x} ${cam.y}) scale(${cam.s})`}><World t={t} {...props} /></g>;
  return (
    <AbsoluteFill style={{backgroundColor: C.paper, filter: overload(t) ? 'saturate(2.7) contrast(1.06) brightness(1.04)' : undefined}}>
      {props.withAudio && <Audio src={staticFile('audio.mp3')} />}
      <svg width={1280} height={720} viewBox="0 0 1280 720">
        <defs>
          <filter id="boil" x="0" y="0" width="1280" height="720" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".025" numOctaves={2} seed={boil} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={3.4} xChannelSelector="R" yChannelSelector="G" /></filter>
          <filter id="grain" x="0" y="0" width="1280" height="720" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves={2} seed={3} /><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .33  0 0 0 0 .28  .14 0 0 0 -.03" /></filter>
          <filter id="grey"><feColorMatrix type="saturate" values=".08" /></filter>
          <filter id="defocus"><feColorMatrix type="saturate" values=".1" /><feGaussianBlur stdDeviation={6} /></filter>
          <filter id="chR"><feColorMatrix values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" /></filter>
          <filter id="chC"><feColorMatrix values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" /></filter>
          <linearGradient id="curl" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#d8d0c2" /><stop offset=".5" stopColor="#fffdf7" /><stop offset="1" stopColor="#bdb4a5" /></linearGradient>
        </defs>
        <rect width={1280} height={720} fill={C.paper} />
        <g filter="url(#boil)">
          {glitch ? <g>
            <g filter="url(#chR)" transform={`translate(${-split} 0)`}><rect x={-40} width={1360} height={720} fill={C.paper} />{world}</g>
            <g filter="url(#chC)" style={{mixBlendMode: 'screen'}} transform={`translate(${split} 0)`}><rect x={-40} width={1360} height={720} fill={C.paper} />{world}</g>
          </g> : world}
          <CodeIntro t={t} hero={props.heroName} />
        </g>
        <rect width={1280} height={720} filter="url(#grain)" style={{mixBlendMode: 'multiply'}} />
      </svg>
    </AbsoluteFill>
  );
};
