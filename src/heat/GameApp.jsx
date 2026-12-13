// @ts-nocheck
import { useEffect, useMemo, useRef, useState } from "react";
import GameCanvas from "./components/GameCanvas";
import createBootScene from "./lib/game/BootScene";
import { EventBus } from "./lib/game";
import manifest from "./game/assets.manifest";
import MenuScene from "./game/scenes/MenuScene";
import PlayScene from "./game/scenes/PlayScene";
import Hud, { Notice } from "./components/Hud";
import CraftPanel from "./components/CraftPanel";
import Leaderboard from "./components/Leaderboard";
import DeathPanel from "./components/DeathPanel";
import MapPanel from "./components/MapPanel";
import FieldNotes from "./components/FieldNotes";
import { readCaches } from "./lib/ledger";
import { setSfxMuted } from "./game/systems/audio";

const BootScene = createBootScene(manifest, { startKey: "menu" });
const MUSIC = "/heat/audio/music.mp3";

export default function GameApp() {
  const [mode, setMode] = useState("menu");
  const [hud, setHud] = useState(null);
  const [notice, setNotice] = useState(null);
  const [panel, setPanel] = useState(null);
  const [final, setFinal] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [muted, setMuted] = useState(false);
  const [revivesUsed, setRevivesUsed] = useState(0);
  const [ledgerTick, setLedgerTick] = useState(0);
  const playRef = useRef(null);
  const audioRef = useRef(null);
  const noticeTimer = useRef(null);
  const feedbackTimer = useRef(null);
  const cachesRef = useRef(readCaches());

  const gameConfig = useMemo(
    () => ({
      scene: [BootScene, MenuScene, PlayScene],
      transparent: true,
      backgroundColor: "rgba(0,0,0,0)",
    }),
    [],
  );

  useEffect(() => {
    const onMode = (m) => {
      setMode(m);
      if (m === "play") setFinal(null);
      if (m !== "dead") setPanel(null);
    };
    const onHud = (h) => setHud(h);
    const onNotice = (n) => {
      setNotice({ ...n, id: Date.now() });
      clearTimeout(noticeTimer.current);
      noticeTimer.current = setTimeout(() => setNotice(null), 3400);
    };
    const onOver = (f) => setFinal(f);
    EventBus.on("mode", onMode);
    EventBus.on("hud", onHud);
    EventBus.on("notice", onNotice);
    EventBus.on("game-over", onOver);
    return () => {
      EventBus.off("mode", onMode);
      EventBus.off("hud", onHud);
      EventBus.off("notice", onNotice);
      EventBus.off("game-over", onOver);
      clearTimeout(noticeTimer.current);
      clearTimeout(feedbackTimer.current);
    };
  }, []);

  useEffect(() => {
    const a = new Audio(MUSIC);
    a.loop = true;
    a.volume = 0.28;
    audioRef.current = a;
    const kick = () => {
      a.play().catch(() => {});
      window.removeEventListener("pointerdown", kick);
      window.removeEventListener("keydown", kick);
    };
    window.addEventListener("pointerdown", kick);
    window.addEventListener("keydown", kick);
    return () => {
      window.removeEventListener("pointerdown", kick);
      window.removeEventListener("keydown", kick);
      a.pause();
      a.src = "";
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted;
    setSfxMuted(muted);
  }, [muted]);

  const openPanel = (name) => {
    setFeedback("");
    setPanel(name);
    if (name !== "notes") playRef.current?.setPaused?.(true);
  };

  const closePanel = () => {
    setPanel(null);
    if (mode !== "dead") playRef.current?.setPaused?.(false);
  };

  const handleCraft = (id) => {
    const res = playRef.current?.craft?.(id);
    if (!res) return;
    setFeedback(res.msg);
    clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(""), 2800);
  };

  const restart = () => {
    cachesRef.current = readCaches();
    setFinal(null);
    setPanel(null);
    setFeedback("");
    setRevivesUsed(0);
    playRef.current?.restartRun?.();
    playRef.current?.setSharedCaches?.(cachesRef.current);
  };

  const reviveNow = () => {
    const ok = playRef.current?.revive?.();
    if (!ok) return;
    setRevivesUsed((n) => n + 1);
    setFinal(null);
  };

  return (
    <div className="heat-root relative h-full w-full overflow-hidden" style={{ background: "#140d09" }}>
      {mode === "menu" && (
        <div
          className="fixed inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/heat/menu.webp)", backgroundPosition: "center 30%" }}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(20,13,9,0.5) 0%, rgba(20,13,9,0.1) 38%, rgba(20,13,9,0.97) 100%)",
            }}
          />
        </div>
      )}

      <GameCanvas
        config={gameConfig}
        style={{ backgroundColor: "transparent" }}
        onSceneReady={(scene) => {
          if (scene && scene.scene && scene.scene.key === "play") {
            playRef.current = scene;
            scene.setSharedCaches?.(cachesRef.current);
            window.__heatPlay = scene;
          }
        }}
      />

      {mode === "menu" && (
        <div
          className="fixed right-3 z-20 flex gap-2"
          style={{ top: "calc(env(safe-area-inset-top, 0px) + 0.7rem)" }}
        >
          <button
            onClick={() => setPanel(panel === "notes" ? null : "notes")}
            className="scorch-chip rounded-full px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-primary/90 active:scale-95"
          >
            Notes
          </button>
          <button
            onClick={() => setPanel("board")}
            className="scorch-chip rounded-full px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-primary/90 active:scale-95"
          >
            Ledger
          </button>
        </div>
      )}

      {mode === "play" && hud && (
        <Hud
          hud={hud}
          onCraft={() => openPanel("craft")}
          onBoard={() => openPanel("board")}
          onMap={() => openPanel("map")}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
        />
      )}

      <Notice notice={notice} />

      {panel === "craft" && hud && (
        <CraftPanel hud={hud} onCraft={handleCraft} onClose={closePanel} feedback={feedback} />
      )}
      {panel === "map" && hud && <MapPanel hud={hud} onClose={closePanel} />}
      {panel === "board" && (
        <Leaderboard
          tick={ledgerTick}
          onClose={() => {
            setLedgerTick((n) => n + 1);
            closePanel();
          }}
        />
      )}
      {panel === "notes" && <FieldNotes onClose={() => setPanel(null)} />}

      {mode === "dead" && final && (
        <DeathPanel
          final={final}
          revivesUsed={revivesUsed}
          onRevive={reviveNow}
          onRestart={restart}
          onBoard={() => setPanel("board")}
        />
      )}
    </div>
  );
}
