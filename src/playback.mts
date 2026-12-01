import type { ReplayMessage } from "./contracts.js";

export const PlaybackPhases = {
  ready: "ready",
  playing: "playing",
  paused: "paused",
  ended: "ended",
} as const;

export const PlaybackActions = {
  load: "load",
  play: "play",
  pause: "pause",
  tick: "tick",
  seek: "seek",
  setSpeed: "setSpeed",
  setSkipIdleGaps: "setSkipIdleGaps",
} as const;

export const PlaybackSpeeds = {
  normal: 1,
  double: 2,
  quadruple: 4,
} as const;

export type PlaybackSpeed = (typeof PlaybackSpeeds)[keyof typeof PlaybackSpeeds];

interface PlayingPhase {
  readonly kind: typeof PlaybackPhases.playing;
  readonly nextMessageAt: number;
  readonly startedAt: number;
  readonly elapsedDelay: number;
}

type PlaybackPhase =
  | { readonly kind: typeof PlaybackPhases.ready }
  | PlayingPhase
  | { readonly kind: typeof PlaybackPhases.paused; readonly elapsedDelay: number }
  | { readonly kind: typeof PlaybackPhases.ended };

export interface PlaybackState {
  readonly messages: readonly ReplayMessage[];
  readonly cursor: number;
  readonly seekRevision: number;
  readonly speed: PlaybackSpeed;
  readonly skipIdleGaps: boolean;
  readonly phase: PlaybackPhase;
}

export type PlaybackAction =
  | { readonly type: typeof PlaybackActions.load; readonly messages: readonly ReplayMessage[] }
  | {
      readonly type:
        typeof PlaybackActions.play | typeof PlaybackActions.pause | typeof PlaybackActions.tick;
      readonly now: number;
    }
  | { readonly type: typeof PlaybackActions.seek; readonly cursor: number; readonly now: number }
  | {
      readonly type: typeof PlaybackActions.setSpeed;
      readonly speed: PlaybackSpeed;
      readonly now: number;
    }
  | {
      readonly type: typeof PlaybackActions.setSkipIdleGaps;
      readonly skipIdleGaps: boolean;
      readonly now: number;
    };

export const initialPlaybackState: PlaybackState = {
  messages: [],
  cursor: 0,
  seekRevision: 0,
  speed: PlaybackSpeeds.normal,
  skipIdleGaps: false,
  phase: { kind: PlaybackPhases.ready },
};

const messageDelay = (current: ReplayMessage, next: ReplayMessage): number => {
  if (current.timestamp === null || next.timestamp === null) return 750;
  return Math.max(0, next.timestamp - current.timestamp);
};

const delayAtCursor = (messages: readonly ReplayMessage[], cursor: number): number =>
  cursor === 0 ? 0 : messageDelay(messages[cursor - 1], messages[cursor]);

const maxIdleGap = 2000;

const playingPhase = (
  state: PlaybackState,
  cursor: number,
  now: number,
  elapsedDelay = 0,
): PlaybackPhase => {
  if (cursor >= state.messages.length) return { kind: PlaybackPhases.ended };
  const recordedDelay = delayAtCursor(state.messages, cursor);
  const delay = state.skipIdleGaps ? Math.min(recordedDelay, maxIdleGap) : recordedDelay;
  const remainingDelay = Math.max(0, delay - elapsedDelay);
  return {
    kind: PlaybackPhases.playing,
    nextMessageAt: now + remainingDelay / state.speed,
    startedAt: now,
    elapsedDelay,
  };
};

// Keep elapsed time in recorded milliseconds so changing speed only affects the remaining wait.
const elapsedDelayAt = (phase: PlayingPhase, speed: PlaybackSpeed, now: number): number =>
  phase.elapsedDelay + Math.max(0, now - phase.startedAt) * speed;

const advanceToMessage = (state: PlaybackState, index: number, now: number): PlaybackState => ({
  ...state,
  cursor: index + 1,
  phase: playingPhase(state, index + 1, now),
});

const seekPhase = (state: PlaybackState, cursor: number, now: number): PlaybackPhase => {
  if (state.phase.kind === PlaybackPhases.playing) return playingPhase(state, cursor, now);
  if (cursor === 0) return { kind: PlaybackPhases.ready };
  if (cursor === state.messages.length) return { kind: PlaybackPhases.ended };
  return { kind: PlaybackPhases.paused, elapsedDelay: 0 };
};

export const playbackReducer = (state: PlaybackState, action: PlaybackAction): PlaybackState => {
  const { phase, messages } = state;

  switch (action.type) {
    case PlaybackActions.load:
      return {
        ...initialPlaybackState,
        messages: action.messages,
        speed: state.speed,
        skipIdleGaps: state.skipIdleGaps,
      };

    case PlaybackActions.play:
      if (messages.length === 0 || phase.kind === PlaybackPhases.playing) return state;
      if (phase.kind === PlaybackPhases.paused) {
        return {
          ...state,
          phase: playingPhase(state, state.cursor, action.now, phase.elapsedDelay),
        };
      }
      return advanceToMessage(state, 0, action.now);

    case PlaybackActions.pause:
      if (phase.kind !== PlaybackPhases.playing) return state;
      return {
        ...state,
        phase: {
          kind: PlaybackPhases.paused,
          elapsedDelay: elapsedDelayAt(phase, state.speed, action.now),
        },
      };

    case PlaybackActions.tick:
      if (phase.kind !== PlaybackPhases.playing || action.now < phase.nextMessageAt) return state;
      return advanceToMessage(state, state.cursor, action.now);

    case PlaybackActions.seek: {
      if (!Number.isInteger(action.cursor)) return state;
      const cursor = Math.max(0, Math.min(action.cursor, messages.length));
      if (cursor === state.cursor) return state;
      return {
        ...state,
        cursor,
        seekRevision: state.seekRevision + 1,
        phase: seekPhase(state, cursor, action.now),
      };
    }

    case PlaybackActions.setSpeed:
    case PlaybackActions.setSkipIdleGaps: {
      const speed = action.type === PlaybackActions.setSpeed ? action.speed : state.speed;
      const skipIdleGaps =
        action.type === PlaybackActions.setSkipIdleGaps ? action.skipIdleGaps : state.skipIdleGaps;
      if (state.speed === speed && state.skipIdleGaps === skipIdleGaps) return state;
      const next = { ...state, speed, skipIdleGaps };
      if (phase.kind !== PlaybackPhases.playing) return next;
      return {
        ...next,
        phase: playingPhase(
          next,
          state.cursor,
          action.now,
          elapsedDelayAt(phase, state.speed, action.now),
        ),
      };
    }
  }
};
