import { motionPlugin } from "./plugin.js";

export const ACTIVE_COMPOSITION = Object.freeze({
  id: "WelcomeToAGI",
  fps: 60,
  plugin: motionPlugin,
});

export const ACTIVE_COMPOSITION_ID = ACTIVE_COMPOSITION.id;
