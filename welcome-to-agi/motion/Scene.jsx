import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { cancelRender, continueRender, delayRender } from "remotion";
import { buildTrack } from "./timeline.js";

export const MotionScene = ({ frame, fps, onAutoLayoutReady, ...context }) => {
  const { text, layout, fontFamily, fontWeight, fontSizeVw, wordGapVw } = context;
  const { videoWidth, videoHeight } = layout;
  const textRef = useRef(null);
  const [metrics, setMetrics] = useState(null);

  // 等价于 SplitText({ type: "chars, words" })
  const words = useMemo(() => {
    let index = 0;
    return text.split(/\s+/).map((word) =>
      Array.from(word).map((char) => ({ char, index: index++ }))
    );
  }, [text]);

  const fontSize = (fontSizeVw / 100) * videoWidth;
  const gap = (wordGapVw / 100) * videoWidth;

  // 字体就绪后量每个字符的位置
  useLayoutEffect(() => {
    let active = true;
    const handle = delayRender("Measuring characters");
    document.fonts
      .load(`${fontWeight} ${fontSize}px "${fontFamily}"`, text)
      .then(() => {
        if (active && textRef.current) {
          const nodes = [...textRef.current.querySelectorAll("[data-char]")];
          setMetrics({
            lefts: nodes.map((node) => node.offsetLeft),
            textWidth: textRef.current.offsetWidth,
          });
          onAutoLayoutReady?.();
        }
        continueRender(handle);
      })
      .catch(cancelRender);
    return () => {
      active = false;
      continueRender(handle);
    };
  }, [text, fontFamily, fontWeight, fontSize, gap, onAutoLayoutReady]);

  const contextKey = JSON.stringify(context);
  const track = useMemo(
    () =>
      metrics ? buildTrack({ ...metrics, fps, context: JSON.parse(contextKey) }) : null,
    [metrics, fps, contextKey]
  );

  const f = track ? Math.min(frame, track.trackX.length - 1) : 0;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        backgroundColor: context.backgroundColor,
      }}
    >
      <div
        ref={textRef}
        style={{
          position: "absolute",
          left: 0,
          top: (videoHeight - fontSize * 1.1) / 2,
          display: "flex",
          width: "max-content",
          whiteSpace: "nowrap",
          gap,
          fontFamily: `"${fontFamily}", sans-serif`,
          fontWeight,
          fontSize,
          lineHeight: 1.1,
          color: context.textColor,
          visibility: track ? "visible" : "hidden",
          transform: `translate3d(${track ? track.trackX[f] : 0}px, 0, 0)`,
          willChange: "transform",
        }}
      >
        {words.map((word, w) => (
          <div key={w} style={{ display: "flex" }}>
            {word.map(({ char, index }) => {
              const state = track?.chars[index]?.[f];
              return (
                <span
                  key={index}
                  data-char
                  style={{
                    display: "inline-block",
                    transform: state
                      ? `translate3d(0, ${state.y}%, 0) rotate(${state.r}deg)`
                      : undefined,
                    willChange: "transform",
                  }}
                >
                  {char}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
