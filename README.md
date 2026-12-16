# 剪视频过程 Motion · Remotion 复刻

用 [Remotion](https://www.remotion.dev/) 复刻的 30 秒手绘风动效：一个小角色钻进自己写出来的剪辑软件，拖素材、剪废片、加转场、打字幕、调参数、卡点、导出，最后交出一条竖屏成片。

![封面](docs/cover.jpg)

> 本仓库还有另一个动效：[welcome to AGI](welcome-to-agi/)（文字逐字弹入，复刻 GSAP SplitText），源码和运行方法见 [`welcome-to-agi/`](welcome-to-agi/)。

- 1280×720 · 30fps · 900 帧（30 秒）· 120 BPM
- 画面全部由 SVG 代码绘制，没有图片或视频素材
- 配乐与音效由 `scripts/make_audio.py` 合成

参考动效：<https://motionface.cc/?recording=e3ee409a-50f7-4b4a-af27-288226e47a57>

## 运行

需要 Node.js 18+。

```bash
npm ci
npm run dev      # 打开 Remotion Studio 预览
npm run render   # 输出 out/editing-motion.mp4
npm run still    # 输出封面 out/cover.png
```

渲染并发固定为 1（见 `remotion.config.ts`）：多标签页同时渲染全屏 SVG 滤镜时，Chrome 可能截到错误画面，成片会闪帧，不建议调高。

重新生成配乐（可选，需要 Python 3、numpy、ffmpeg）：`npm run audio`

## 分镜

| 时间 | 内容 |
| --- | --- |
| 0.0–2.0s | 代码窗口打字，铅笔描出剪辑软件界面，主角掉进来 |
| 2.0–5.0s | 伸长手臂把四段素材拖进时间轴，铺上音乐 |
| 5.0–8.6s | 播放发现失焦片段，两刀剪断，扔进垃圾桶，波纹删除 |
| 8.6–12.0s | 旋转、翻页、故障三个转场抛到剪辑点 |
| 12.0–15.6s | 字幕打错字（瞥 → 警），Ctrl+Z 撤销，盖章「已修正」 |
| 16.0–20.2s | 拉闪光、饱和度爆表、戴墨镜、缩放冲击 |
| 20.2–23.6s | 生成节拍标记，踩点跳舞 |
| 23.7–26.5s | 导出卡在 99.999%，一头撞到完成 |
| 26.5–30.0s | 成片放大轮播，便签收尾 |

## 改成自己的内容

在 Studio 右侧面板，或 `src/Root.tsx` 的 `defaultProps` 里修改：

| 参数 | 作用 |
| --- | --- |
| `heroName` | 代码窗口与便签署名里的角色名 |
| `fileName` | 顶栏文件名 |
| `noteLead` / `noteTitle` | 结尾便签两行字 |
| `handle` / `tags` | 成片里的账号与话题 |
| `withAudio` | 是否带声音 |

也可以在命令行覆盖：

```bash
npx remotion render EditingMotion out/my.mp4 --props='{"noteTitle":"我的作品"}'
```

## 结构

```
src/lib/timeline.ts        镜头、播放头、角色动作等全部时间轴数据
src/lib/anim.ts            缓动、关键帧、弹跳工具
src/components/Scenes.tsx  四段「素材」画面
src/components/Hero.tsx    主角与胶片手臂
src/components/Phone.tsx   手机预览、转场特效、短视频界面
src/components/Ui.tsx      剪辑软件界面
src/components/Stickers.tsx 花字、气泡、烟尘、彩带
src/Video.tsx              总合成
```

## 与参考视频的差异

主角换成了原创的胶卷罐角色「阿卷」，相关文案一并调整；配乐与音效为重新合成。镜头、节奏、布局和段落按参考视频还原。

## 许可

本仓库自写代码使用 MIT 许可，参考动效的创意归原作者所有。Remotion 有自己的[许可条款](https://www.remotion.dev/license)，公司使用前请查看。字体「小赖字体」和 Noto Sans SC 均为 SIL OFL 1.1，通过 npm 安装。
