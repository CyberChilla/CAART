import { useEffect, useReducer } from "react";
import {
  initialPlaybackState,
  PlaybackActions,
  PlaybackPhases,
  playbackReducer,
} from "../src/playback.mjs";

const scheduleTick = (deadline: number, onTick: (now: number) => void): (() => void) => {
  const timer: { id?: number } = {};

  const schedule = (): void => {
    const delay = Math.max(0, deadline - performance.now());
    // setTimeout の上限を超える間隔は分割して待つ
    timer.id = window.setTimeout(
      () => {
        const now = performance.now();
        if (now < deadline) {
          schedule();
        } else {
          onTick(now);
        }
      },
      Math.min(Math.ceil(delay), 2_147_483_647),
    );
  };

  schedule();
  return () => window.clearTimeout(timer.id);
};

export const usePlayback = () => {
  const [state, dispatch] = useReducer(playbackReducer, initialPlaybackState);
  const { phase } = state;

  useEffect(() => {
    if (phase.kind === PlaybackPhases.playing) {
      return scheduleTick(phase.nextMessageAt, (now) =>
        dispatch({ type: PlaybackActions.tick, now }),
      );
    }
  }, [phase]);

  return [state, dispatch] as const;
};
