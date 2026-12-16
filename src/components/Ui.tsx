import React from 'react';
import {BLACK, C, HAND} from '../lib/theme';
import {between, hit, kf, lerp, linear, pop, prog, rnd} from '../lib/anim';
import {PX_PER_SEC, SLIDER_X, T0, clips, isPlaying, overload, playhead, renderPct, satPos, sliders, subtitle, timecode} from '../lib/timeline';
import {Crop} from './Scenes';
import {Sticker} from './Stickers';

const Txt: React.FC<React.SVGProps<SVGTextElement>> = (p) => <text fontFamily={HAND} fill={C.ink} {...p} />;
export const Pencil: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y}) rotate(-52)`}><path d="M0 0L9-5H34V5H9z" fill={C.yellow} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" /><path d="M0 0L9-5V5z" fill="#f7e3c4" stroke={C.ink} strokeWidth={1.6} /><rect x={30} y={-5} width={7} height={10} fill={C.red} stroke={C.ink} strokeWidth={1.6} /></g>
);
/** rounded panel whose outline is drawn by a pencil between [a,b], then contents fade in */
export const Panel: React.FC<{t: number; a: number; b: number; x: number; y: number; w: number; h: number; r?: number; fill?: string; children?: React.ReactNode}> = ({t, a, b, x, y, w, h, r = 12, fill = C.panel, children}) => {
  const p = prog(t, a, b, linear);
  if (p <= 0) return null;
  const per = 2 * (w + h), d = p * per;
  const tip = d < w ? [x + d, y] : d < w + h ? [x + w, y + d - w] : d < 2 * w + h ? [x + w - (d - w - h), y + h] : [x, y + h - (d - 2 * w - h)];
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} opacity={p} />
    <g opacity={prog(t, b - 0.05, b + 0.14)}>{children}</g>
    <path d={`M${x + r} ${y}H${x + w - r}q${r} 0 ${r} ${r}V${y + h - r}q0 ${r} ${-r} ${r}H${x + r}q${-r} 0 ${-r} ${-r}V${y + r}q0 ${-r} ${r} ${-r}`} fill="none" stroke={C.ink} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
    {p < 1 && <Pencil x={tip[0]} y={tip[1]} />}
  </g>;
};

export const CodeIntro: React.FC<{t: number; hero: string}> = ({t, hero}) => {
  if (t > 1.02) return null;
  const n = Math.floor(5 + t * 78);
  const L: [string, string][][] = [
    [['const ', '#6759b8'], ['剪辑软件', C.tealDark], [' = ', C.ink], [hero, '#b9543e'], ['.写代码()', C.ink]],
    [['剪辑软件', C.tealDark], ['.画出(', C.ink], ['时间轴, 预览, 面板', '#c08a1e'], [')', C.ink]],
    [[hero, '#b9543e'], ['.钻进去()', C.ink]],
  ];
  let left = n;
  const p = prog(t, 0.72, 1.0);
  return <g transform={`translate(${lerp(0, 72, p)} ${lerp(0, -12, p)}) scale(${lerp(1, 0.24, p)} ${lerp(1, 0.2, p)})`} opacity={1 - prog(t, 0.92, 1.02)}>
    <g transform={`translate(640 358) rotate(${-4 * Math.sin(p * Math.PI)}) translate(-640 -358)`}>
      <rect x={318} y={266} width={652} height={200} rx={12} fill={C.ink} opacity={0.12} />
      <rect x={313} y={258} width={652} height={200} rx={12} fill="#fffdf8" stroke={C.ink} strokeWidth={3} />
      <path d="M313 292V270q0-12 12-12H953q12 0 12 12V292z" fill="#ece5d8" stroke={C.ink} strokeWidth={2.4} />
      {[C.red, C.yellow, C.green].map((c, i) => <circle key={c} cx={332 + i * 17} cy={275} r={5} fill={c} stroke={C.ink} strokeWidth={1.6} />)}
      <Txt x={640} y={281} fontSize={16} textAnchor="middle" fill={C.line}>{hero}.js — 终端</Txt>
      {L.map((line, i) => {
        const y = 335 + i * 46;
        const parts = line.map(([s, c], k) => { const cut = [...s].slice(0, Math.max(0, left)).join(''); left -= [...s].length; return <tspan key={k} fill={c}>{cut}</tspan>; });
        return <g key={i}><Txt x={338} y={y} fontSize={16} fill={C.faint}>{i + 1}</Txt><Txt x={374} y={y} fontSize={27} xmlSpace="preserve">{parts}{left <= 0 && left > -14 && <tspan fill={C.red}>▌</tspan>}</Txt></g>;
      })}
    </g>
  </g>;
};

export const TopBar: React.FC<{t: number; file: string}> = ({t, file}) => {
  const pct = renderPct(t), done = t >= 25.97, busy = t >= 23.97 && !done;
  const press = hit(t, 23.97, 14) + hit(t, 25.95, 10);
  return <Panel t={t} a={0.82} b={1.02} x={22} y={7} w={1236} h={43} r={10} fill="#f6f1e7">
    {[C.red, C.yellow, C.green].map((c, i) => <circle key={c} cx={42 + i * 16} cy={29} r={5} fill={c} stroke={C.ink} strokeWidth={1.8} />)}
    <g transform="translate(92 17)"><rect x={0} y={8} width={25} height={16} rx={2} fill={C.red} stroke={C.ink} strokeWidth={2} /><path d="M0 7L24 0l1 6L1 12z" fill="#fff" stroke={C.ink} strokeWidth={2} /><path d="M6 5l3 5M14 3l3 5" stroke={C.ink} strokeWidth={2} /></g>
    <Txt x={128} y={36} fontSize={21}>{file}</Txt>
    <rect x={567} y={13} width={149} height={32} rx={8} fill={C.ink} /><Txt x={641} y={36} fontSize={19} fill="#f7f2e8" textAnchor="middle">{timecode(t)}</Txt>
    <Txt x={748} y={34} fontSize={13} fill={C.line}>已自动保存</Txt>
    <rect x={996} y={15} width={60} height={28} rx={7} fill="#eee8dc" stroke={C.ink} strokeWidth={2} /><Txt x={1026} y={35} fontSize={16} textAnchor="middle">1080p</Txt>
    <g transform={`translate(1157 29) scale(${1 - 0.07 * press}) translate(-1157 -29)`}>
      <rect x={1067} y={12} width={180} height={34} rx={8} fill={done ? C.green : busy ? '#f6e7bd' : C.teal} stroke={C.ink} strokeWidth={2.4} />
      {busy && <g><clipPath id="rp"><rect x={1069} y={14} width={1.76 * pct} height={30} rx={6} /></clipPath><g clipPath="url(#rp)"><rect x={1067} y={12} width={180} height={34} fill={C.yellow} />{[...Array(14)].map((_, i) => <path key={i} d={`M${1052 + i * 16 + ((t * 40) % 16)} 48l14-38`} stroke="#f7d77c" strokeWidth={6} />)}</g></g>}
      <Txt x={1157} y={36} fontSize={19} textAnchor="middle" fill={busy ? C.ink : '#fff'}>{done ? '完成 ✓' : busy ? `渲染中 ${pct}%` : '↥ 导出'}</Txt>
    </g>
  </Panel>;
};

const THUMBS = [['night', '夜景.mp4', '2.4s', 41, 102], ['ramen', '拉面.mp4', '4.6s', 159, 102], ['shiba', '柴犬.mov', '2.4s', 41, 194], ['dance', '阿卷蹦迪.mp4', '2.8s', 159, 194]] as const;
const FX = [['旋转', C.lav], ['翻页', C.mint], ['故障', C.pink], ['缩放', C.sky], ['滑动', C.yellowSoft], ['叠化', C.grey]] as const;
export const FxIcon: React.FC<{i: number}> = ({i}) => {
  const p = {stroke: C.ink, strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return [
    <path key={0} d="M1 1q4-4 5 2t-8 5-7-11 12-8 9 15-18 7" fill="none" {...p} stroke={C.tealDark} strokeWidth={4} />,
    <g key={1}><path d="M-9-12H9V12H-9z" fill="#fff" {...p} /><path d="M-5-6H5M-5-1H5M-5 4H0" {...p} /><path d="M9 4L1 12H9z" fill={C.yellow} {...p} /></g>,
    <g key={2}><path d="M-13-8H8v5h6v6H8v6H-8V4h-6v-6h1z" fill={C.lavDark} {...p} /><path d="M-5-2H4" {...p} /></g>,
    <g key={3}><path d="M4 5L13 14" {...p} strokeWidth={5.5} stroke={C.red} /><circle cx={-2} cy={-2} r={9} fill="#fff" {...p} /><path d="M-6-2H2M-2-6V2" {...p} /></g>,
    <g key={4}><rect x={-3} y={-9} width={15} height={18} rx={3} fill={C.teal} {...p} /><path d="M-14-5h7M-14 0h7M-14 5h7" {...p} /></g>,
    <g key={5}><rect x={-12} y={-12} width={15} height={15} fill={C.lavDark} {...p} /><rect x={-3} y={-3} width={15} height={15} fill="#fff" opacity={0.8} {...p} strokeDasharray="3 3" /></g>,
  ][i];
};
export const LeftPanel: React.FC<{t: number}> = ({t}) => {
  const tab = t < 8.55 ? 0 : t < 12.02 ? 1 : 2;
  const flip = (base: number, i: number) => Math.max(0.02, pop(t, base + i * 0.045));
  const used = [9.05, 10.25, 11.15];
  return <Panel t={t} a={0.95} b={1.15} x={22} y={62} w={260} h={318}>
    {['素材', '转场', '文字'].map((s, i) => <g key={s}><rect x={35 + i * 80} y={71} width={75} height={25} rx={6} fill={tab === i ? C.yellow : '#eee9df'} stroke={tab === i ? C.ink : C.line} strokeWidth={2} /><Txt x={72 + i * 80} y={90} fontSize={16} textAnchor="middle" fill={tab === i ? C.ink : C.line}>{s}</Txt></g>)}
    {tab === 0 && <g>
      {THUMBS.map(([id, name, dur, x, y], i) => {
        const hot = between(t, 2.15 + i * 0.45, 2.5 + i * 0.45);
        return <g key={id}>{hot && <rect x={x - 5} y={y - 1} width={117} height={76} rx={9} fill={C.yellow} opacity={0.75} />}
          <clipPath id={`th${i}`}><rect x={x} y={y + 4} width={107} height={64} rx={6} /></clipPath><g clipPath={`url(#th${i})`}><Crop id={id} x={x} y={y + 4} w={107} h={64} /></g>
          <rect x={x} y={y + 4} width={107} height={64} rx={6} fill="none" stroke={C.ink} strokeWidth={2.4} />
          <rect x={x + 76} y={y + 50} width={28} height={14} rx={4} fill={C.ink} opacity={0.75} /><Txt x={x + 90} y={y + 61} fontSize={10.5} fill="#fff" textAnchor="middle">{dur}</Txt>
          <Txt x={x + 53} y={y + 82} fontSize={12.5} textAnchor="middle">{name}</Txt></g>;
      })}
      {[41, 159].map((x) => <g key={x}><rect x={x} y={289} width={107} height={62} rx={6} fill="none" stroke={C.faint} strokeWidth={2} strokeDasharray="5 5" /><path d={`M${x + 45} 320h18M${x + 54} 311v18`} stroke={C.line} strokeWidth={2} /><Txt x={x + 53} y={367} fontSize={12} textAnchor="middle" fill={C.faint}>导入素材</Txt></g>)}
    </g>}
    {tab === 1 && FX.map(([n, c], i) => {
      const x = 92 + (i % 2) * 120, y = 137 + Math.floor(i / 2) * 84;
      return <g key={n} transform={`translate(${x} ${y}) scale(${flip(8.57, i)} 1)`} opacity={i < 3 && t > used[i] ? 0.4 : 1}><rect x={-53} y={-31} width={106} height={60} rx={8} fill={c} stroke={C.ink} strokeWidth={2.4} /><FxIcon i={i} /><Txt y={45} fontSize={13} textAnchor="middle">{n}</Txt></g>;
    })}
    {tab === 2 && [['综艺', C.yellowSoft], ['气泡', C.pink], ['霓虹', '#2c2744']].map(([n, c], i) => (
      <g key={n} transform={`translate(152 ${149 + i * 90}) scale(1 ${flip(12.04, i)})`}><rect x={-112} y={-41} width={224} height={80} rx={9} fill={c} stroke={C.ink} strokeWidth={2.4} /><Txt x={-102} y={-25} fontSize={11} fill={i === 2 ? '#aaa3cc' : C.line}>{n}</Txt>
        {i === 0 && <Sticker text="前方高能" x={0} y={13} size={34} fill="#f3c344" />}
        {i === 1 && <g><rect x={-66} y={-22} width={132} height={44} rx={22} fill="#fff" stroke="#e07a98" strokeWidth={2.6} /><text y={9} textAnchor="middle" fontFamily={BLACK} fontWeight={900} fontSize={25} fill="#e07a98">好耶～</text></g>}
        {i === 2 && <text y={10} textAnchor="middle" fontFamily={BLACK} fontWeight={900} fontSize={28} fill="#fff" stroke="#a86bff" strokeWidth={5} paintOrder="stroke">霓虹 NEON</text>}
      </g>))}
  </Panel>;
};

export const AdjustPanel: React.FC<{t: number}> = ({t}) => {
  const s = sliders(t), hot = overload(t);
  const rows: [string, number, string][] = [['闪光', s.flash / 100, `${s.flash}%`], ['饱和度', satPos(s.sat), hot ? '爆表!!' : `${s.sat}%`], ['缩放冲击', s.zoom / 100, `${s.zoom}%`], ['速度', 0.5, '1.0x']];
  return <Panel t={t} a={1.15} b={1.38} x={1010} y={62} w={248} h={318}>
    <Txt x={1026} y={98} fontSize={23}>调整</Txt><path transform="translate(1088 90)" d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2z" fill={C.yellow} stroke={C.ink} strokeWidth={1.6} /><path d="M1024 108H1244" stroke={C.faint} strokeWidth={2} />
    {rows.map(([n, v, label], i) => {
      const y = 152 + i * 61, x = lerp(SLIDER_X[0], SLIDER_X[1], v), r = i === 1 && hot;
      return <g key={n}><Txt x={1022} y={y - 21} fontSize={17}>{n}</Txt><Txt x={1240 + (r ? rnd(Math.floor(t * 30)) * 4 - 2 : 0)} y={y - 21} fontSize={17} textAnchor="end" fill={r ? C.red : C.line}>{label}</Txt>
        <rect x={SLIDER_X[0]} y={y - 4} width={216} height={8} rx={4} fill="#d9d3c8" stroke={C.ink} strokeWidth={2} /><rect x={SLIDER_X[0]} y={y - 4} width={Math.max(0, x - SLIDER_X[0])} height={8} rx={4} fill={r ? C.red : C.teal} stroke={C.ink} strokeWidth={2} /><circle cx={x} cy={y} r={10} fill="#fff" stroke={C.ink} strokeWidth={2.6} />
        {r && [0, 1, 2].map((k) => <circle key={k} cx={x - 6 + k * 7} cy={y - 14 - ((t * 60 + k * 11) % 30)} r={4 + k} fill="#fff" stroke={C.line} strokeWidth={1.5} opacity={0.6} />)}</g>;
    })}
  </Panel>;
};

const CUTS: [number, number, number][] = [[268, 9.36, 0], [468, 10.72, 1], [641, 11.46, 2]];
export const Timeline: React.FC<{t: number}> = ({t}) => {
  const ph = playhead(t), list = clips(t), sub = subtitle(t);
  const audio = prog(t, 4.1, 4.85);
  const tc = t > 12.45;
  return <Panel t={t} a={1.25} b={1.5} x={22} y={392} w={1236} h={314}>
    {/* ruler */}
    <path d="M84 432H1246" stroke={C.line} strokeWidth={2} />
    {[...Array(33)].map((_, i) => <path key={i} d={`M${T0 + i * PX_PER_SEC / 2} 432v${i % 4 ? -7 : -13}`} stroke={C.line} strokeWidth={1.8} />)}
    {[...Array(9)].map((_, i) => <Txt key={i} x={T0 + i * PX_PER_SEC * 2} y={412} fontSize={14} textAnchor="middle" fill={C.line}>{`0:${String(i * 2).padStart(2, '0')}`}</Txt>)}
    {/* tracks */}
    {([[445, 31, C.yellowSoft], [482, 70, C.mint], [560, 45, C.lav]] as const).map(([y, h, c], i) => <g key={y}><rect x={84} y={y} width={1162} height={h} rx={4} fill="#efeae1" /><rect x={34} y={y} width={42} height={h} rx={7} fill={c} stroke={C.ink} strokeWidth={2.4} />
      {i === 0 && <text x={55} y={467} textAnchor="middle" fontFamily={BLACK} fontWeight={900} fontSize={17} fill={C.ink}>T</text>}{i === 1 && <path d="M48 506l16 10-16 10z" fill={C.ink} />}{i === 2 && <path d="M52 591V573l12-4v17M52 591a4 4 0 1 1-1-3M64 586a4 4 0 1 1-1-3" fill={C.ink} stroke={C.ink} strokeWidth={2.4} />}</g>)}
    {/* clips */}
    {list.map((c, i) => <g key={i} transform={`translate(${c.x + c.w / 2} 517) scale(1 ${1 - c.squash}) translate(${-(c.x + c.w / 2)} -517)`}>
      <clipPath id={`cl${i}`}><rect x={c.x + 1} y={482} width={Math.max(1, c.w - 2)} height={70} rx={7} /></clipPath>
      <g clipPath={`url(#cl${i})`} filter={c.grey ? 'url(#grey)' : undefined}>{[...Array(Math.ceil(c.w / 62))].map((_, k) => <Crop key={k} id={c.id} x={c.x + k * 62} y={482} w={62.5} h={70} t={0.2 + k * 0.4} />)}{c.grey && <rect x={c.x} y={482} width={c.w} height={70} fill="#666" opacity={0.35} />}</g>
      <rect x={c.x + 1} y={482} width={Math.max(1, c.w - 2)} height={70} rx={7} fill="none" stroke={C.ink} strokeWidth={2.6} />
      {c.label && c.w > 70 && <g><rect x={c.x + 7} y={487} width={c.name.length * 8.6 + 8} height={15} rx={4} fill="#fff" opacity={0.92} /><Txt x={c.x + 11} y={499} fontSize={11}>{c.name}</Txt></g>}
      {c.grey && <Txt x={c.x + c.w / 2} y={522} fontSize={15} fill="#fff" textAnchor="middle">失焦…</Txt>}
    </g>)}
    {/* text clip */}
    {tc && <g transform={`translate(469 460) scale(${Math.max(0.05, pop(t, 12.45))} 1) translate(-469 -460)`}><rect x={469} y={446} width={179} height={28} rx={6} fill={C.yellow} stroke={C.ink} strokeWidth={2.4} /><Txt x={478} y={466} fontSize={15}>T {sub.text}</Txt></g>}
    {/* audio */}
    {audio > 0 && <g><clipPath id="au"><rect x={95} y={558} width={1060 * audio} height={49} /></clipPath><g clipPath="url(#au)"><rect x={95} y={562} width={1060} height={42} rx={7} fill={C.lav} stroke={C.ink} strokeWidth={2.4} />
      <path d={[...Array(172)].map((_, i) => { const a = (2 + (i < 34 ? 4 : 12) * rnd(i) * (i % 6 < 2 ? 1 : 0.6)) * (i % 12 === 0 && i > 34 ? 1.3 : 1); return `M${104 + i * 6} ${587 - a}V${587 + a}`; }).join('')} stroke={C.lavDark} strokeWidth={2.6} strokeLinecap="round" /><Txt x={104} y={576} fontSize={11.5}>♪ bgm_阿卷.wav</Txt></g></g>}
    {/* beat markers */}
    {t > 20.4 && [...Array(32)].map((_, i) => { const at = 20.4 + i * 0.033, x = T0 + i * PX_PER_SEC / 2; if (t < at) return null; const b = t < 23.6 ? hit(t % 0.5, 0, 9) * 4 : 0; return <path key={i} d="M-7-6H7L0 7z" transform={`translate(${x} ${621 + b - 16 * (1 - pop(t, at))})`} fill={C.yellow} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />; })}
    {t > 21.3 && <g transform={`translate(1203 583) scale(${pop(t, 21.3) * (1 - 0.12 * hit(t, 21.6, 12))})`}><rect x={-39} y={-21} width={80} height={42} rx={8} fill={C.yellow} stroke={C.ink} strokeWidth={2.6} /><path d="M-29-5h14l-7 11z" fill={C.ink} /><Txt x={11} y={7} fontSize={20} textAnchor="middle">卡点</Txt></g>}
    {/* zoom widget + gag footnote */}
    <path d="M50 681h11M66 681H160M167 681h10M172 676v10" stroke={C.faint} strokeWidth={2} /><circle cx={106} cy={681} r={5} fill="#fff" stroke={C.line} strokeWidth={2} />
    <Txt x={1240} y={686} fontSize={12} textAnchor="end" fill={C.faint}>手搓 0 · 剪好就走</Txt>
    {/* transition badges */}
    {CUTS.map(([x, at, i]) => t > at && <g key={x} transform={`translate(${x} 517) scale(${pop(t, at)})`}><circle r={15} fill="#fff" stroke={C.ink} strokeWidth={2.6} /><g transform="scale(.66)"><FxIcon i={i} /></g></g>)}
    {/* playhead */}
    {t > 1.75 && <g transform={`translate(${ph} 0)`}><path d="M0 410V640" stroke={C.red} strokeWidth={3} /><path d="M-9 400H9V412L0 421L-9 412z" fill={C.red} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" /></g>}
  </Panel>;
};

export const Transport: React.FC<{t: number}> = ({t}) => <g opacity={prog(t, 1.35, 1.5) * (1 - prog(t, 26.5, 26.7))} stroke={C.ink} strokeWidth={2} strokeLinejoin="round">
  <path d="M621 372l-10 6 10 6zM608 372v12" fill={C.ink} /><circle cx={648} cy={378} r={11} fill="#fff" />{isPlaying(t) ? <path d="M645 373v10M651 373v10" strokeWidth={2.8} /> : <path d="M645 372l8 6-8 6z" fill={C.ink} />}<path d="M675 372l10 6-10 6zM688 372v12" fill={C.ink} />
</g>;
