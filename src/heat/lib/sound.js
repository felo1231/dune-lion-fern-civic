// @ts-nocheck
/** Mute bus used by scene helpers. HTML audio for music and sfx lives elsewhere. */
const listeners = new Set();

export const sound = {
  _muted: false,
  get muted() {
    return this._muted;
  },
  set muted(v) {
    this._muted = !!v;
    for (const fn of listeners) {
      try {
        fn(this._muted);
      } catch {
        /* a listener must not break mute */
      }
    }
  },
  onMute(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  claim() {
    return () => {};
  },
};

export function sfx() {}
export function music() {}
