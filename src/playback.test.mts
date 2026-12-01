import assert from "node:assert/strict";
import { test } from "node:test";
import type { ReplayMessage } from "./contracts.js";
import {
  initialPlaybackState,
  PlaybackActions,
  PlaybackPhases,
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
