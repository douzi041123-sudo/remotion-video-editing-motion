import { random } from "remotion";
import { DEFAULT_MOTION_PROPS } from "./config.js";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const num = (params, key, min, max) => {
  const parsed = Number(params[key]);
  return clamp(Number.isFinite(parsed) ? parsed : DEFAULT_MOTION_PROPS[key], min, max);
};

export const resolveMotionSceneContext = (params = {}) => {
  const text = typeof params.text === "string" ? params.text.trim() : "";
  return {
    ...DEFAULT_MOTION_PROPS,
    ...params,
    text: text || DEFAULT_MOTION_PROPS.text,
    ending: params.ending === "hold" ? "hold" : "through",
    durationSeconds: num(params, "durationSeconds", 1, 120),
    holdSeconds: num(params, "holdSeconds", 0, 30),
    yPercent: num(params, "yPercent", 0, 1000),
    rotation: num(params, "rotation", 0, 360),
    backOvershoot: num(params, "backOvershoot", 0, 10),
    scrub: num(params, "scrub", 0, 10),
    settleAt: num(params, "settleAt", 0, 0.95),
    fontSizeVw: num(params, "fontSizeVw", 1, 40),
    wordGapVw: num(params, "wordGapVw", 0, 40),
    layout: {
      videoWidth: Math.round(num(params, "videoWidth", 320, 4096)),
      videoHeight: Math.round(num(params, "videoHeight", 320, 4096)),
    },
  };
};

export const getMotionDurationInFrames = ({ fps = 60, sceneContext, pluginParams } = {}) => {
  const context = sceneContext ?? resolveMotionSceneContext(pluginParams ?? {});
  return Math.max(1, Math.round(context.durationSeconds * fps));
};

export const buildMotionSceneProps = ({ frame = 0, fps = 60, sceneContext, pluginParams } = {}) => {
  const context = sceneContext ?? resolveMotionSceneContext(pluginParams ?? {});
  return { ...context, frame, fps };
};

// GSAP back.out(s)
const backOut = (s) => (p) => {
  const q = p - 1;
  return q * q * ((s + 1) * q + s) + 1;
};

// GSAP expo.out，ScrollTrigger 的 scrub 平滑用的就是它
const expoOut = (t) => {
  const q = 1 - t;
  return 1 - (2 ** (10 * (q - 1)) * q + q ** 6 * (1 - q));
};

// hold 模式的位移：前段匀速，后段平滑减速到 0（速度连续）
const cruiseThenBrake = (u, cruise = 0.35) => {
  const speed = 1 / (cruise + (1 - cruise) / 3);
  if (u <= cruise) return speed * u;
  const v = (u - cruise) / (1 - cruise);
  return speed * (cruise + ((1 - cruise) * (1 - (1 - v) ** 3)) / 3);
};

/**
 * 根据量到的字符位置，一次算好所有帧。结果只取决于输入，
 * 所以 Remotion 乱序、并行渲染时每帧都能独立取值。
 *
 * lefts: 每个字符左边缘相对文字起点的距离(px)；textWidth: 整句宽度(px)
 */
export const buildTrack = ({ lefts, textWidth, fps, context }) => {
  const { videoWidth: vw } = context.layout;
  const total = getMotionDurationInFrames({ fps, sceneContext: context });
  const isHold = context.ending === "hold";
  const ease = backOut(context.backOvershoot);

  const restX = (vw - textWidth) / 2;
  const travel = isHold ? vw - restX : vw + textWidth;
  const tail = isHold ? context.holdSeconds + context.scrub * 0.5 : 0;
  const moveFrames = Math.max(1, total - 1 - tail * fps);

  const trackX = Array.from({ length: total }, (_, f) => {
    const u = clamp(f / moveFrames, 0, 1);
    return vw - travel * (isHold ? cruiseThenBrake(u) : u);
  });

  const chars = lefts.map((left, i) => {
    const fromY = (random(`y-${context.seed}-${i}`) * 2 - 1) * context.yPercent;
    const fromR = (random(`r-${context.seed}-${i}`) * 2 - 1) * context.rotation;
    // 原作：字的左边缘从画面 100% 走到 30% 时完成弹入。
    // hold 模式里靠右的字走不到 30%，改为在自己的停留位置前完成。
    const endX = isHold
      ? Math.max(context.settleAt * vw, restX + left + (vw - restX - left) * 0.12)
      : context.settleAt * vw;

    // 复现 ScrollTrigger 的 scrub：目标每变一次，就从当前值重新起一段 expo.out
    let from = 0;
    let target = 0;
    let startFrame = 0;
    const valueAt = (f) => {
      if (context.scrub === 0) return target;
      const t = clamp((f - startFrame) / fps / context.scrub, 0, 1);
      return from + (target - from) * expoOut(t);
    };

    return trackX.map((x, f) => {
      const current = valueAt(f);
      const next = clamp((vw - (x + left)) / (vw - endX), 0, 1);
      if (next !== target) {
        from = current;
        target = next;
        startFrame = f;
      }
      const remain = 1 - ease(context.scrub === 0 ? next : current);
      return { y: fromY * remain, r: fromR * remain };
    });
  });

  return { trackX, chars };
};
