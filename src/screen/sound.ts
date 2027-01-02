import type { Game } from "../rules/game.ts";
import { folderOf } from "./folder.ts";
import type { Store } from "./language.ts";

export type Sound = "mark" | "gem" | "wrong" | "won" | "lost";
export type Note = { hz: number; at: number; length: number; loudness: number; wave: OscillatorType };

// Made for this game. Times are in seconds.
const note = (hz: number, at: number, length: number, wave: OscillatorType = "triangle", loudness = 0.12): Note =>
  ({ hz, at, length, loudness, wave });

export const SOUNDS: Record<Sound, readonly Note[]> = {
  // Short and quiet: a drag plays it once for every square it crosses off.
  mark: [note(1500, 0, 0.04, "triangle", 0.06)],
  gem: [note(660, 0, 0.09), note(990, 0.08, 0.14)],
  wrong: [note(140, 0, 0.25, "sawtooth", 0.08)],
  won: [note(523, 0, 0.14), note(659, 0.1, 0.14), note(784, 0.2, 0.14), note(1047, 0.3, 0.35)],
  lost: [note(392, 0, 0.18), note(311, 0.16, 0.18), note(233, 0.32, 0.35)],
};

// A sound that cannot start within this time of its move is dropped, never played late.
const LATE_MS = 200;
const FADE_IN = 0.015;
// Between the ticks of one finger movement that made several X's.
const NEXT_TICK = 0.045;

export function soundFor(before: Game, after: Game): Sound | null {
  if (before.status === "playing" && after.status !== "playing") return after.status;
  if (after.hearts < before.hearts) return "wrong";
  if (more(before, after, "gem") > 0) return "gem";
  return newMarks(before, after) > 0 ? "mark" : null;
}

export function newMarks(before: Game, after: Game): number {
  return more(before, after, "marked");
}

function more(before: Game, after: Game, state: Game["squares"][number]): number {
  const count = (game: Game) => game.squares.filter((square) => square === state).length;
  return count(after) - count(before);
}

export function soundKey(path: string): string {
  return `glitzdoku:${folderOf(path)}:sound`;
}

// On unless "off" is stored: nothing stored, something else or blocked storage all mean on.
export function loadSound(store: Store, key: string): boolean {
  try {
    return store().getItem(key) !== "off";
  } catch {
    return true;
  }
}

export function saveSound(store: Store, key: string, on: boolean): void {
  try {
    store().setItem(key, on ? "on" : "off");
  } catch {}
}

export type Audio = Pick<AudioContext, "currentTime" | "destination" | "createOscillator" | "createGain" | "resume" | "close"> & {
  // Safari adds "interrupted", after a lock or a call.
  state: string;
};
type AudioScope = { AudioContext?: new () => Audio; navigator?: object };

export function openAudio(scope: AudioScope): Audio {
  // "ambient" lets the player's own music carry on. Only Safari has this setting.
  const session = (scope.navigator as { audioSession?: { type: string } } | undefined)?.audioSession;
  if (session) session.type = "ambient";
  if (!scope.AudioContext) throw new Error("this browser has no Web Audio");
  return new scope.AudioContext();
}

// Every failure is swallowed: the game plays the same without sound.
export function speaker(open: () => Audio, on: boolean, now: () => number) {
  let audio: Audio | null = null;

  function close(): void {
    const old = audio;
    audio = null;
    try {
      old?.close().catch(() => {});
    } catch {}
  }

  function start(ready: Audio, sound: Sound, times: number): void {
    const notes = Array.from({ length: times }, (_, i) => SOUNDS[sound].map((one) => ({ ...one, at: one.at + i * NEXT_TICK }))).flat();
    try {
      for (const { hz, at, length, loudness, wave } of notes) {
        const tone = ready.createOscillator();
        const volume = ready.createGain();
        const from = ready.currentTime + at;
        tone.type = wave;
        tone.frequency.value = hz;
        // Faded in and out, so that no note clicks.
        volume.gain.setValueAtTime(0, from);
        volume.gain.linearRampToValueAtTime(loudness, from + FADE_IN);
        volume.gain.linearRampToValueAtTime(0, from + length);
        tone.connect(volume);
        volume.connect(ready.destination);
        tone.start(from);
        tone.stop(from + length);
      }
    } catch {}
  }

  function resume(asleep: Audio): Promise<void> {
    try {
      return asleep.resume();
    } catch (refused) {
      return Promise.reject(refused);
    }
  }

  return {
    // Called on every touch or click: browsers only let sound start from one.
    unlock(): void {
      if (!on) return;
      // An interrupted one may never resume, so it is replaced.
      if (audio?.state === "interrupted" || audio?.state === "closed") close();
      try {
        audio ??= open();
      } catch {
        return;
      }
      if (audio.state !== "running") resume(audio).catch(() => {});
    },
    play(sound: Sound, times = 1): void {
      const asked = audio;
      if (!on || !asked) return;
      if (asked.state === "running") return start(asked, sound, times);
      const at = now();
      resume(asked).then(() => {
        if (audio === asked && asked.state === "running" && now() - at <= LATE_MS) start(asked, sound, times);
      }, () => {});
    },
    // Closing also cuts off a sound that is playing. The next touch opens a new one.
    close,
    turn(to: boolean): void {
      on = to;
      if (!on) close();
    },
  };
}
