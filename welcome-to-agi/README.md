# welcome to AGI

用 [create-vibe-motion](https://github.com/vibe-motion/create-vibe-motion) 搭建，复刻 GSAP 官方的
[ContainerAnimation SplitText](https://codepen.io/GreenSock/pen/MYyBrZw)（MIT）。

需要先装 Node.js 和 pnpm。

```bash
pnpm install
pnpm dev            # 打开 Remotion Studio 预览，右侧面板可直接改参数
pnpm render         # 原版：滑入 → 滑出，可循环
pnpm render:hold    # 定格版：滑入后停在正中
pnpm render:alpha   # 透明底 MOV，用于剪辑软件叠加
```

- 改文字：`motion/render-presets/` 里对应 json 的 `text`
- 其他参数（时长、散开幅度、回弹、颜色、随机种子）：`motion/config.js`，都有注释
- 字体：原作用的是付费字体 PP Mori，这里换成了开源的 Hanken Grotesk。
  本机装了 Mori 的话，把 `fontFamily` 改成它的名字即可。
