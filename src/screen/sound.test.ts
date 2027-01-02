import assert from "node:assert/strict";
import { test } from "node:test";
import { levels } from "../boards/levels.ts";
import { parseBoard } from "../rules/board.ts";
import { newGame, play, type Game } from "../rules/game.ts";
import { loadSound, newMarks, openAudio, saveSound, soundFor, soundKey, SOUNDS, speaker, type Audio } from "./sound.ts";

const start = newGame(parseBoard(levels[0]!));
const gems = start.solution;
const wrong = [...start.squares.keys()].filter((square) => !gems.includes(square));
const place = (game: Game, square: number) => play(game, { type: "place", square });
const heard = (game: Game, square: number) => soundFor(game, place(game, square));

test("a right gem, a wrong gem, the last gem and the last heart each have their sound", () => {
  assert.equal(heard(start, gems[0]!), "gem");
  assert.equal(heard(start, wrong[0]!), "wrong");
  assert.equal(heard(gems.slice(0, -1).reduce(place, start), gems.at(-1)!), "won");
  assert.equal(heard(wrong.slice(0, 2).reduce(place, start), wrong[2]!), "lost");
});

test("each new X sounds, by tap or by drag", () => {
  const marked = play(start, { type: "tap", square: 0 });
  assert.equal(soundFor(start, marked), "mark");
  const dragged = play(marked, { type: "drag", squares: [0, 1] });
  assert.equal(soundFor(marked, dragged), "mark");
  assert.equal(soundFor(dragged, play(dragged, { type: "drag", squares: [0, 1, 2] })), "mark");
});

test("one movement counts every new X it makes, and none for squares that had one", () => {
  const jump = play(start, { type: "drag", squares: [0, 1, 2, 3] });
  assert.equal(newMarks(start, jump), 4);
  const some = play(start, { type: "drag", squares: [1, 2] });
  assert.equal(newMarks(some, play(some, { type: "drag", squares: [0, 1, 2, 3] })), 2);
});

test("several X's at once tick one after another", () => {
  const sound = fake();
  const out = speaker(sound.open, true, sound.now);
  out.unlock();
  sound.opened[0]!.wake();
  out.play("mark", 4);
  assert.deepEqual(sound.notes, hz("mark", "mark", "mark", "mark"));
  const times = sound.starts;
  assert.equal(new Set(times).size, 4);
  assert.ok(times.every((time, i) => i === 0 || time - times[i - 1]! >= SOUNDS.mark[0]!.length));
});

test("taking an X away, dragging over X's and a double tap on a gem or a wrong square are silent", () => {
  const marked = play(start, { type: "drag", squares: [0, 1] });
  assert.equal(soundFor(marked, play(marked, { type: "tap", square: 0 })), null);
  assert.equal(soundFor(marked, play(marked, { type: "drag", squares: [0, 1] })), null);
  for (const square of [gems[0]!, wrong[0]!]) {
    const placed = place(start, square);
    assert.equal(soundFor(placed, play(placed, { type: "tap", square })), null);
    assert.equal(heard(placed, square), null);
  }
  const won = gems.reduce(place, start);
  assert.equal(heard(won, wrong[0]!), null);
});

const memory = () => {
  const kept = new Map<string, string>();
  return () => ({ getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value) });
};
const blocked = () => {
  throw new Error("blocked");
};

test("sound is on unless the player turned it off, and that is kept", () => {
  const store = memory();
  assert.equal(loadSound(store, "k"), true);
  saveSound(store, "k", false);
  assert.equal(loadSound(store, "k"), false);
  saveSound(store, "k", true);
  assert.equal(loadSound(store, "k"), true);
  store().setItem("k", "abc");
  assert.equal(loadSound(store, "k"), true);
  assert.equal(loadSound(blocked, "k"), true);
  saveSound(blocked, "k", false);
  assert.notEqual(soundKey("/test/"), soundKey("/"));
});

type Refuses = "nothing" | "resume" | "resume at once" | "notes";

// A stand-in for the browser's sound system: it records the notes and wakes only when told to.
function fake(refuses: Refuses = "nothing") {
  const opened: { state: string; wake: () => void }[] = [];
  const notes: number[] = [];
  const starts: number[] = [];
  let time = 0;
  const open = (): Audio => {
    const waiting: (() => void)[] = [];
    const audio = {
      state: "suspended",
      currentTime: 0,
      destination: {} as AudioDestinationNode,
      resume() {
        if (refuses === "resume") return Promise.reject(new Error("refused"));
        if (refuses === "resume at once") throw new Error("refused");
        return new Promise<void>((done) => waiting.push(done));
      },
      close() {
        audio.state = "closed";
        return Promise.resolve();
      },
      createOscillator() {
        if (refuses === "notes") throw new Error("refused");
        const tone = { type: "", frequency: { value: 0 }, connect() {}, stop() {}, start: (when: number) => { notes.push(tone.frequency.value); starts.push(when); } };
        return tone as unknown as OscillatorNode;
      },
      createGain() {
        const gain = { setValueAtTime() {}, linearRampToValueAtTime() {} };
        return { gain, connect() {} } as unknown as GainNode;
      },
    };
    opened.push({
      get state() { return audio.state; },
      set state(to) { audio.state = to; },
      wake: () => {
        audio.state = "running";
        waiting.splice(0).forEach((done) => done());
      },
    });
    return audio;
  };
  return { open, opened, notes, starts, now: () => time, later: (ms: number) => void (time += ms) };
}
const settled = () => new Promise((done) => setImmediate(done));
const hz = (...sounds: (keyof typeof SOUNDS)[]) => sounds.flatMap((sound) => SOUNDS[sound].map((note) => note.hz));

test("a running sound system gets the notes of the sound asked for", () => {
  const sound = fake();
  const out = speaker(sound.open, true, sound.now);
  out.unlock();
  sound.opened[0]!.wake();
  for (const name of ["mark", "gem", "wrong", "won", "lost"] as const) out.play(name);
  assert.deepEqual(sound.notes, hz("mark", "gem", "wrong", "won", "lost"));
  out.unlock();
  assert.equal(sound.opened.length, 1);
});

test("off is silent and opens no sound system, and turning off closes the one in use", () => {
  const sound = fake();
  const out = speaker(sound.open, false, sound.now);
  out.unlock();
  out.play("gem");
  assert.equal(sound.opened.length, 0);
  out.turn(true);
  out.unlock();
  sound.opened[0]!.wake();
  out.turn(false);
  assert.equal(sound.opened[0]!.state, "closed");
  out.unlock();
  out.play("gem");
  assert.equal(sound.opened.length, 1);
  assert.deepEqual(sound.notes, []);
});

test("a sound plays if the system wakes in a moment, and is dropped if it wakes later", async () => {
  for (const [wait, expected] of [[100, hz("gem")], [1000, []]] as const) {
    const sound = fake();
    const out = speaker(sound.open, true, sound.now);
    out.unlock();
    out.play("gem");
    sound.later(wait);
    sound.opened[0]!.wake();
    await settled();
    assert.deepEqual(sound.notes, expected, `after ${wait} ms`);
  }
});

test("an interrupted or closed sound system is replaced at the next touch, never two open at once", () => {
  for (const state of ["interrupted", "closed"]) {
    const sound = fake();
    const out = speaker(sound.open, true, sound.now);
    out.unlock();
    sound.opened[0]!.wake();
    sound.opened[0]!.state = state;
    out.unlock();
    assert.deepEqual(sound.opened.map((audio) => audio.state), ["closed", "suspended"]);
  }
});

test("after the game is put away the next touch opens a new sound system", () => {
  const sound = fake();
  const out = speaker(sound.open, true, sound.now);
  out.unlock();
  out.close();
  out.play("gem");
  out.unlock();
  sound.opened[1]!.wake();
  out.play("won");
  assert.deepEqual(sound.notes, hz("won"));
});

test("a refused or missing sound system throws nothing", async () => {
  for (const refuses of ["resume", "resume at once", "notes"] as const) {
    const sound = fake(refuses);
    const out = speaker(sound.open, true, sound.now);
    out.unlock();
    out.play("gem");
    sound.opened[0]!.wake();
    out.play("gem");
    await settled();
  }
  const none = speaker(() => openAudio({}), true, () => 0);
  none.unlock();
  none.play("won");
});

test("Safari is asked to leave the player's music on", () => {
  const session = { type: "auto" };
  openAudio({ AudioContext: class {} as unknown as new () => Audio, navigator: { audioSession: session } });
  assert.equal(session.type, "ambient");
});
