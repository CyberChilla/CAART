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
} as const;

type PlaybackPhase =
  | { readonly kind: typeof PlaybackPhases.ready }
  | { readonly kind: typeof PlaybackPhases.playing; readonly nextMessageAt: number }
  | { readonly kind: typeof PlaybackPhases.paused; readonly remainingDelay: number }
  | { readonly kind: typeof PlaybackPhases.ended };

export interface PlaybackState {
  readonly messages: readonly ReplayMessage[];
  readonly cursor: number;
  readonly seekRevision: number;
  readonly phase: PlaybackPhase;
}

export type PlaybackAction =
  | { readonly type: typeof PlaybackActions.load; readonly messages: readonly ReplayMessage[] }
  | {
      readonly type:
        typeof PlaybackActions.play | typeof PlaybackActions.pause | typeof PlaybackActions.tick;
      readonly now: number;
    }
  | { readonly type: typeof PlaybackActions.seek; readonly cursor: number; readonly now: number };

export const initialPlaybackState: PlaybackState = {
  messages: [],
  cursor: 0,
  seekRevision: 0,
  phase: { kind: PlaybackPhases.ready },
};

const messageDelay = (current: ReplayMessage, next: ReplayMessage): number => {
  if (current.timestamp === null || next.timestamp === null) return 750;
  return Math.max(0, next.timestamp - current.timestamp);
};

const delayAtCursor = (messages: readonly ReplayMessage[], cursor: number): number =>
  cursor === 0 ? 0 : messageDelay(messages[cursor - 1], messages[cursor]);

const playingPhase = (state: PlaybackState, cursor: number, now: number): PlaybackPhase => {
  if (cursor >= state.messages.length) return { kind: PlaybackPhases.ended };
  return {
    kind: PlaybackPhases.playing,
    nextMessageAt: now + delayAtCursor(state.messages, cursor),
  };
};

const advanceToMessage = (state: PlaybackState, index: number, now: number): PlaybackState => ({
  ...state,
  cursor: index + 1,
  phase: playingPhase(state, index + 1, now),
});

const seekPhase = (state: PlaybackState, cursor: number, now: number): PlaybackPhase => {
  if (state.phase.kind === PlaybackPhases.playing) return playingPhase(state, cursor, now);
  if (cursor === 0) return { kind: PlaybackPhases.ready };
  if (cursor === state.messages.length) return { kind: PlaybackPhases.ended };
  return { kind: PlaybackPhases.paused, remainingDelay: delayAtCursor(state.messages, cursor) };
};

export const playbackReducer = (state: PlaybackState, action: PlaybackAction): PlaybackState => {
  const { phase, messages } = state;

  switch (action.type) {
    case PlaybackActions.load:
      return { ...initialPlaybackState, messages: action.messages };

    case PlaybackActions.play:
      if (messages.length === 0 || phase.kind === PlaybackPhases.playing) return state;
      if (phase.kind === PlaybackPhases.paused) {
        return {
          ...state,
          phase: {
            kind: PlaybackPhases.playing,
            nextMessageAt: action.now + phase.remainingDelay,
          },
        };
      }
      return advanceToMessage(state, 0, action.now);

    case PlaybackActions.pause:
      if (phase.kind !== PlaybackPhases.playing) return state;
      return {
        ...state,
        phase: {
          kind: PlaybackPhases.paused,
          remainingDelay: Math.max(0, phase.nextMessageAt - action.now),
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
  }
};
