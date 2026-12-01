import assert from "node:assert/strict";
import { test } from "node:test";
import type { ReplayMessage } from "./contracts.js";
import {
  initialPlaybackState,
  PlaybackActions,
  PlaybackPhases,
  PlaybackSpeeds,
  playbackReducer,
} from "./playback.mts";

const timestamps = [0, 1000, 4000, 6000];
const messages: ReplayMessage[] = timestamps.map((timestamp) => ({
  role: "user",
  text: String(timestamp),
  timestamp,
}));

const load = () => playbackReducer(initialPlaybackState, { type: PlaybackActions.load, messages });

test("seeks while paused and resumes at the following message", () => {
  const playing = playbackReducer(load(), { type: PlaybackActions.play, now: 0 });
  const paused = playbackReducer(playing, { type: PlaybackActions.pause, now: 100 });
  const selected = playbackReducer(paused, { type: PlaybackActions.seek, cursor: 2, now: 200 });
  assert.equal(selected.cursor, 2);
  assert.equal(selected.phase.kind, PlaybackPhases.paused);
  assert.equal(playbackReducer(selected, { type: PlaybackActions.tick, now: 10_000 }), selected);

  const resumed = playbackReducer(selected, { type: PlaybackActions.play, now: 20_000 });
  assert.equal(playbackReducer(resumed, { type: PlaybackActions.tick, now: 22_999 }), resumed);
  assert.equal(playbackReducer(resumed, { type: PlaybackActions.tick, now: 23_000 }).cursor, 3);
});

test("seeks while playing and replaces the old message deadline", () => {
  const playing = playbackReducer(load(), { type: PlaybackActions.play, now: 0 });
  const selected = playbackReducer(playing, { type: PlaybackActions.seek, cursor: 2, now: 200 });
  assert.equal(selected.cursor, 2);
  assert.equal(selected.phase.kind, PlaybackPhases.playing);
  assert.equal(playbackReducer(selected, { type: PlaybackActions.tick, now: 1000 }), selected);
  assert.equal(playbackReducer(selected, { type: PlaybackActions.tick, now: 3200 }).cursor, 3);

  const start = playbackReducer(selected, { type: PlaybackActions.seek, cursor: 0, now: 300 });
  assert.equal(start.cursor, 0);
  assert.equal(playbackReducer(start, { type: PlaybackActions.tick, now: 300 }).cursor, 1);

  const end = playbackReducer(selected, { type: PlaybackActions.seek, cursor: 4, now: 300 });
  assert.equal(end.cursor, 4);
  assert.equal(end.phase.kind, PlaybackPhases.ended);
  assert.equal(playbackReducer(end, { type: PlaybackActions.tick, now: 10_000 }), end);
});

test("seeks to both ends without starting playback", () => {
  const end = playbackReducer(load(), { type: PlaybackActions.seek, cursor: 4, now: 0 });
  assert.equal(end.cursor, 4);
  assert.equal(end.phase.kind, PlaybackPhases.ended);
  assert.equal(playbackReducer(end, { type: PlaybackActions.play, now: 0 }).cursor, 1);

  const start = playbackReducer(end, { type: PlaybackActions.seek, cursor: 0, now: 0 });
  assert.equal(start.cursor, 0);
  assert.equal(start.phase.kind, PlaybackPhases.ready);
  assert.equal(playbackReducer(start, { type: PlaybackActions.play, now: 0 }).cursor, 1);
  assert.equal(
    playbackReducer(initialPlaybackState, { type: PlaybackActions.seek, cursor: 1, now: 0 }),
    initialPlaybackState,
  );
});

test("changes speed during playback using only the remaining interval", () => {
  const playing = playbackReducer(load(), { type: PlaybackActions.play, now: 0 });
  const faster = playbackReducer(playing, {
    type: PlaybackActions.setSpeed,
    speed: PlaybackSpeeds.double,
    now: 400,
  });
  assert.equal(faster.cursor, 1);
  assert.equal(playbackReducer(faster, { type: PlaybackActions.tick, now: 699 }), faster);

  const fasterAgain = playbackReducer(faster, {
    type: PlaybackActions.setSpeed,
    speed: PlaybackSpeeds.quadruple,
    now: 600,
  });
  assert.equal(playbackReducer(fasterAgain, { type: PlaybackActions.tick, now: 649 }), fasterAgain);
  const advanced = playbackReducer(fasterAgain, { type: PlaybackActions.tick, now: 650 });
  assert.equal(advanced.cursor, 2);
  assert.equal(playbackReducer(advanced, { type: PlaybackActions.tick, now: 650 }), advanced);
  assert.equal(playbackReducer(advanced, { type: PlaybackActions.tick, now: 1400 }).cursor, 3);
});

test("changes speed while paused without counting paused time", () => {
  const playing = playbackReducer(load(), { type: PlaybackActions.play, now: 0 });
  const paused = playbackReducer(playing, { type: PlaybackActions.pause, now: 200 });
  const faster = playbackReducer(paused, {
    type: PlaybackActions.setSpeed,
    speed: PlaybackSpeeds.quadruple,
    now: 5000,
  });
  assert.equal(faster.cursor, 1);
  assert.equal(faster.phase.kind, PlaybackPhases.paused);

  const resumed = playbackReducer(faster, { type: PlaybackActions.play, now: 10_000 });
  assert.equal(playbackReducer(resumed, { type: PlaybackActions.tick, now: 10_199 }), resumed);
  assert.equal(playbackReducer(resumed, { type: PlaybackActions.tick, now: 10_200 }).cursor, 2);

  const reloaded = playbackReducer(resumed, { type: PlaybackActions.load, messages });
  assert.equal(reloaded.speed, PlaybackSpeeds.quadruple);
  assert.equal(reloaded.cursor, 0);
});
