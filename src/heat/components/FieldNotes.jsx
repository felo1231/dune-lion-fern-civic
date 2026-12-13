// @ts-nocheck
import { createPortal } from "react-dom";

const NOTES = [
  ["Walk", "WASD or arrows. On a phone, drag the sand. Hold Shift to sprint — it drinks energy."],
  ["Scavenge", "Walk over glowing piles. Water and food are the difference between noon and night."],
  ["Shade", "Open Craft and pitch a Desert Tent before the sun peaks. Storms cannot reach you under canvas."],
  ["The map", "Oasis is the cool water in the south-east. The bunker in the south-west stays cold."],
  ["Mirage", "When you fall, the heat offers one free second wind. After that, the sand keeps you."],
  ["Caches", "Other survivors left crates on the dunes. Leave your own when a run ends."],
];

export default function FieldNotes({ onClose }) {
  const host = typeof document !== "undefined" ? document.body : null;
  if (!host) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div
        className="scorch-panel rise-in relative w-full overflow-y-auto rounded-t-3xl p-5 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] md:max-w-lg md:rounded-3xl"
        style={{ maxHeight: "calc(100dvh - 2.5rem)" }}
      >
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="font-display text-2xl tracking-wider text-secondary">FIELD NOTES</div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-secondary/40">How to last the day</div>
          </div>
          <button
            onClick={onClose}
            className="h-10 w-10 rounded-full border border-white/15 text-secondary/70 active:scale-95"
            aria-label="Close notes"
          >
            ✕
          </button>
        </div>
        <div className="space-y-2.5">
          {NOTES.map(([title, body]) => (
            <div key={title} className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
              <div className="font-display text-[15px] tracking-wide text-primary">{title}</div>
              <div className="mt-0.5 text-[12.5px] leading-snug text-secondary/70">{body}</div>
            </div>
          ))}
        </div>
      </div>
    </div>,
    host,
  );
}
