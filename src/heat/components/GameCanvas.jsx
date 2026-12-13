// @ts-nocheck
import { useEffect, useRef } from "react";
import { createGame, EventBus } from "../lib/game";
import { installSceneHelpers } from "../lib/game/helpers";

export default function GameCanvas({ config, onSceneReady, style }) {
  const host = useRef(null);
  const ready = useRef(onSceneReady);
  ready.current = onSceneReady;

  useEffect(() => {
    const parent = host.current;
    if (!parent) return;
    installSceneHelpers();
    const game = createGame(parent, config);
    const onReady = (scene) => ready.current?.(scene);
    EventBus.on("scene-ready", onReady);
    return () => {
      EventBus.off("scene-ready", onReady);
      try {
        game.destroy(true);
      } catch {
        /* already gone */
      }
    };
    // config is stable for the life of the page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} className="absolute inset-0" style={style} />;
}
