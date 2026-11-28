import type { ReplayMessage } from "./contracts.js";

type PlaybackPhase =
  | { readonly kind: "ready" }
  | { readonly kind: "playing"; readonly nextMessageAt: number }
  | { readonly kind: "paused"; readonly remainingDelay: number }
  | { readonly kind: "ended" };

export interface PlaybackState {
  readonly messages: readonly ReplayMessage[];
  readonly cursor: number;
  readonly phase: PlaybackPhase;
}

export type PlaybackAction =
  | { readonly type: "load"; readonly messages: readonly ReplayMessage[] }
  | { readonly type: "play" | "pause" | "tick"; readonly now: number };

export const initialPlaybackState: PlaybackState = {
  messages: [],
  cursor: 0,
  phase: { kind: "ready" },
};

const messageDelay = (current: ReplayMessage, next: ReplayMessage): number => {
  if (current.timestamp === null || next.timestamp === null) return 750;
  return Math.max(0, next.timestamp - current.timestamp);
};

const advanceToMessage = (state: PlaybackState, index: number, now: number): PlaybackState => {
  const cursor = index + 1;
  const next = state.messages[cursor];
  return {
    ...state,
    cursor,
    phase: next
      ? { kind: "playing", nextMessageAt: now + messageDelay(state.messages[index], next) }
      : { kind: "ended" },
  };
};

export const playbackReducer = (state: PlaybackState, action: PlaybackAction): PlaybackState => {
  const { phase, messages } = state;

  switch (action.type) {
    case "load":
      return { ...initialPlaybackState, messages: action.messages };

    case "play":
      if (messages.length === 0 || phase.kind === "playing") return state;
      if (phase.kind === "paused") {
        return {
          ...state,
          phase: { kind: "playing", nextMessageAt: action.now + phase.remainingDelay },
        };
      }
      return advanceToMessage(state, 0, action.now);

    case "pause":
      if (phase.kind !== "playing") return state;
      return {
        ...state,
        phase: { kind: "paused", remainingDelay: Math.max(0, phase.nextMessageAt - action.now) },
      };

    case "tick":
      if (phase.kind !== "playing" || action.now < phase.nextMessageAt) return state;
      return advanceToMessage(state, state.cursor, action.now);
  }
};
