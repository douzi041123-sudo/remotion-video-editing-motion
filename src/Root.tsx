import React, {useEffect, useState} from 'react';
import {Composition, continueRender, delayRender} from 'remotion';
import 'cn-fontsource-xiaolai-sc-regular/font.css';
import '@fontsource/noto-sans-sc/900.css';
import {EditingMotion, type Props} from './Video';
import {DURATION, FPS} from './lib/timeline';

// CJK web fonts are split in unicode-range slices: request every glyph used so no frame renders with a fallback.
const GLYPHS = '剪辑软件写代码画出时间轴预览面板钻进去终端素材转场文字旋翻页故障缩放滑动叠化夜景拉面柴犬阿卷蹦迪导入综艺气泡霓虹好耶～调整闪光饱和度冲击速爆表已自动保存渲染中完成失焦对…这段在发呆清爽开工！太亮了稳撤销前方高能预瞥警空心网唰哐当修正满卡点叮拿捏分享搓就走手秒 ↥✓♪▌—·!?%.:_()#@0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

const WithFonts: React.FC<Props> = (p) => {
  const [handle] = useState(() => delayRender('loading fonts'));
  useEffect(() => {
    const all = GLYPHS + Object.values(p).filter((v) => typeof v === 'string').join('');
    Promise.all([document.fonts.load('20px "Xiaolai SC"', all), document.fonts.load('900 20px "Noto Sans SC"', all)])
      .catch((e) => console.error('font load failed', e))
      .finally(() => continueRender(handle));
  }, []);
  return <EditingMotion {...p} />;
};

export const Root: React.FC = () => (
  <Composition id="EditingMotion" component={WithFonts} width={1280} height={720} fps={FPS} durationInFrames={DURATION}
    defaultProps={{heroName: '阿卷', fileName: '阿卷剪辑_最终版_打死不改(3).mp4', noteLead: '30 秒剪完，', noteTitle: '一条成片', handle: '@阿卷 · 一条成片', tags: '#AI剪辑 #卡点 #code2video', withAudio: true}} />
);
