// @ts-nocheck
import Phaser from "phaser";
import { installOriginHitAreas } from "./game/hit-area";
import { installPageInput } from "./game/page-input";
import { installPressRules } from "./game/press-rules";

export const EventBus = new Phaser.Events.EventEmitter();

export function createGame(parent, config = {}) {
  const { scene, physics, backgroundColor = "#140d09", scale, audio, ...rest } = config;
  installOriginHitAreas();
  installPageInput();
  installPressRules();
  const w = parent?.clientWidth || (typeof window !== "undefined" ? window.innerWidth : 800);
  const h = parent?.clientHeight || (typeof window !== "undefined" ? window.innerHeight : 600);
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor,
    scene: scene || [],
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: w,
      height: h,
      ...scale,
    },
    physics: {
      default: "arcade",
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
        ...(physics?.arcade || {}),
      },
    },
    input: {
      activePointers: 3,
      touch: { capture: true },
    },
    render: { antialias: true },
    banner: false,
    ...rest,
    // Music and effects use HTML audio so the page stays quiet until a tap.
    audio: { noAudio: true, ...(audio || {}) },
  });
}
