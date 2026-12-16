import React from 'react';
import {C, HAND} from '../lib/theme';
import {lerp, pop, prog, rnd} from '../lib/anim';
import {phone, subtitle} from '../lib/timeline';
import {Scene} from './Scenes';
import {Sticker} from './Stickers';

const W = 185, H = 287;
/** Phone in its own 203 x 305 box. `feed` fades in the short-video UI for the ending. */
export const Phone: React.FC<{t: number; feed: number; handle: string; tags: string}> = ({t, feed, handle, tags}) => {
  const st = phone(t);
  const sub = subtitle(t);
  const flash = t > 16.2 ? 1 : 0.4;
  const zoomKick = t > 18.8 && t < 26.5 ? 1 + 0.07 * Math.exp(-((t % 0.5) * 9)) * prog(t, 18.8, 19.4) : 1;
  const sc = (id: NonNullable<typeof st.a>) => <Scene id={id} t={t} flash={flash} />;
  let body: React.ReactNode;
  if (!st.a) body = <rect width={W} height={H} fill="#1a1714" />;
  else if (st.fx === 'spin') {
    const p = st.p, front = p < 0.5;
    const s = 1 - 0.45 * Math.sin(p * Math.PI);
    body = <g><rect width={W} height={H} fill="#1b1f3d" /><g transform={`translate(${W / 2} ${H / 2}) rotate(${p * 360}) scale(${s}) translate(${-W / 2} ${-H / 2})`}>{sc(front ? st.a : st.b!)}</g>
      {[60, 90, 120].map((r) => <path key={r} d={`M${W / 2 - r} ${H / 2}a${r} ${r} 0 0 1 ${r} ${-r}`} fill="none" stroke="#fff" strokeWidth={2} opacity={0.5 * Math.sin(p * Math.PI)} transform={`rotate(${p * 540 + r} ${W / 2} ${H / 2})`} />)}</g>;
  } else if (st.fx === 'page') {
    // page peels from bottom-right towards top-left along a moving diagonal
    const k = lerp(W + H + 10, -60, st.p);
    const f = Math.min(150, (W + H - k) * 0.42);
    const A = [k - H - 20, H + 20], B = [k + 20, -20];
    body = <g>{sc(st.b!)}
      <clipPath id="peel"><path d={`M-300-20H${B[0]}L${A[0]} ${A[1]}H-300z`} /></clipPath><g clipPath="url(#peel)">{sc(st.a)}</g>
      <path d={`M${B[0]} ${B[1]}L${A[0]} ${A[1]}L${A[0] - f * 0.2} ${A[1] - f * 1.5}Q${(A[0] + B[0]) / 2 - f * 0.55} ${(A[1] + B[1]) / 2 - f * 0.55} ${B[0]} ${B[1]}z`} fill="url(#curl)" stroke={C.ink} strokeWidth={2} />
    </g>;
  } else if (st.fx === 'glitch') {
    body = <g>{sc(st.p < 0.45 ? st.a : st.b!)}
      {[...Array(7)].map((_, i) => {
        const q = Math.floor(t * 15) * 9 + i;
        const y = rnd(q) * H, h = 8 + rnd(q + 3) * 26;
        return <g key={i}><clipPath id={`gl${i}`}><rect y={y} width={W} height={h} /></clipPath><g clipPath={`url(#gl${i})`}><g transform={`translate(${(rnd(q + 5) - 0.5) * 80} 0)`}>{sc(st.p < 0.45 ? st.b! : st.a!)}</g></g><rect y={y} width={W} height={2} fill={i % 2 ? '#3df0e6' : '#ff4fa0'} /></g>;
      })}</g>;
  } else body = <g transform={`translate(${W / 2} ${H * 0.6}) scale(${zoomKick}) translate(${-W / 2} ${-H * 0.6})`}>{sc(st.a)}</g>;

  const bar = prog(t, 27, 27.35) * feed;
  return (
    <g>
      <rect x={-4} y={62} width={6} height={22} rx={2} fill={C.ink} /><rect x={-4} y={92} width={6} height={36} rx={2} fill={C.ink} /><rect x={201} y={84} width={6} height={44} rx={2} fill={C.ink} />
      <rect width={203} height={305} rx={26} fill="#2a2521" stroke={C.ink} strokeWidth={3} />
      <clipPath id="screen"><rect width={W} height={H} rx={19} /></clipPath>
      <g transform="translate(9 9)"><g clipPath="url(#screen)">
        <g filter={st.blur > 0 ? 'url(#defocus)' : undefined}>{body}</g>
        {st.blur > 0 && <g opacity={st.blur}>
          <rect width={W} height={H} fill="#777" opacity={0.12} />
          <path d="M22 62V44H40M145 44H163V62M163 225V243H145M40 243H22V225" fill="none" stroke="#fff" strokeWidth={3} />
          <path d="M106 112a14 14 0 1 1-14-14" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" transform={`rotate(${t * 400} 92 112)`} />
          <text x={92} y={156} textAnchor="middle" fontFamily={HAND} fontSize={21} fill="#fff" stroke={C.ink} strokeWidth={4} paintOrder="stroke">对焦中…</text>
        </g>}
        {((t < 15.55 && sub.text) || (t > 27.72 && t < 28.25)) && (
          <g>
            <Sticker text={t > 27 ? '前方高能预警' : sub.text} x={10} y={194} size={27} fill="#f3c344" anchor="start" w={165} chars={6} />
            {sub.typo && <path d="M149 200q3-6 6 0t6 0t6 0t6 0" fill="none" stroke={C.red} strokeWidth={2.6} />}
          </g>
        )}
        {t > 28.7 && <g transform={`translate(80 104) rotate(-7) scale(${pop(t, 28.72)})`}><Sticker text="拿捏了!" x={0} y={8} size={35} fill="#f3c344" /></g>}
        {bar > 0 && <g opacity={bar}>
          <circle cx={164} cy={62} r={12} fill="#86cdb0" stroke="#fff" strokeWidth={2} /><circle cx={160} cy={61} r={2} fill={C.ink} /><circle cx={168} cy={61} r={2} fill={C.ink} /><path d="M160 66q4 3 8 0" stroke={C.ink} strokeWidth={1.6} fill="none" /><circle cx={164} cy={75} r={5} fill={C.red} /><path d="M161.5 75h5M164 72.5v5" stroke="#fff" strokeWidth={1.4} />
          <path transform={`translate(164 97) scale(${1 + 0.2 * Math.exp(-((t % 0.5) * 8))})`} d="M0 8C-16-3-9-14 0-6C9-14 16-3 0 8z" fill="#ef6f8d" stroke={C.ink} strokeWidth={1.6} />
          <path d="M153 121h22v13h-12l-5 5v-5h-5z" fill="#fff" stroke={C.ink} strokeWidth={1.6} /><path d="M153 166q2-12 13-12v-6l10 9-10 9v-6q-8 0-13 6z" fill="#fff" stroke={C.ink} strokeWidth={1.6} />
          {[[`${(9 + prog(t, 27, 29.4) * 1.2).toFixed(1)}w`, 116], [String(Math.round(2200 + 133 * prog(t, 27, 29.4))), 149], ['分享', 180]].map(([s, y]) => <text key={y} x={164} y={y} textAnchor="middle" fontFamily={HAND} fontSize={9.5} fill="#fff" stroke={C.ink} strokeWidth={2} paintOrder="stroke">{s}</text>)}
          <text x={12} y={258} fontFamily={HAND} fontSize={10.5} fill="#fff" stroke={C.ink} strokeWidth={2} paintOrder="stroke">{handle}</text>
          <text x={12} y={273} fontFamily={HAND} fontSize={8.6} fill="#fff" stroke={C.ink} strokeWidth={2} paintOrder="stroke">{tags}</text>
        </g>}
      </g></g>
      <rect x={85} y={16} width={34} height={9} rx={4.5} fill="#14110f" />
    </g>
  );
};
