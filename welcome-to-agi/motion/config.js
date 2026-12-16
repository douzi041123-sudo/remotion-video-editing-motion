export const DEFAULT_LAYOUT_PARAMS = Object.freeze({
  videoWidth: 1920,
  videoHeight: 1080,
});

export const DEFAULT_ANIMATION_PARAMS = Object.freeze({
  text: "welcome to AGI",

  // "through" = 原作：文字从右侧滑入，一直滑出左侧（首尾空画面，可无缝循环）
  // "hold"    = 滑入后减速，整句停在画面正中
  ending: "through",
  durationSeconds: 7,
  holdSeconds: 1.5, // 仅 hold：整句停稳后的停留时间

  // 逐字弹入，数值取自原 CodePen
  yPercent: 200, // random(-200, 200)
  rotation: 20, // random(-20, 20)
  backOvershoot: 1.2, // back.out(1.2)
  scrub: 1, // scrub: 1
  settleAt: 0.3, // end: "left 30%"
  seed: 7, // 换一个数 = 换一组随机起始位置

  // 外观
  fontFamily: "Hanken Grotesk Variable",
  fontWeight: 600,
  fontSizeVw: 10,
  wordGapVw: 4,
  textColor: "#fffce1",
  backgroundColor: "#0e100f", // 写 "transparent" 可导出透明底
});

export const DEFAULT_MOTION_PROPS = Object.freeze({
  ...DEFAULT_LAYOUT_PARAMS,
  ...DEFAULT_ANIMATION_PARAMS,
});
