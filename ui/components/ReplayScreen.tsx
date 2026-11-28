import { Alert, Divider, Stack } from "@mantine/core";
import { useState } from "react";
import { OpenLogResultKinds } from "../../src/contracts.js";
import type { Localization } from "../../src/localization.js";
import { usePlayback } from "../usePlayback";
import { Conversation } from "./Conversation";
import { PlaybackControls } from "./PlaybackControls";
import { SessionHeader } from "./SessionHeader";

interface ReplayScreenProps {
  localization: Localization;
}

export const ReplayScreen = (props: ReplayScreenProps) => {
  const { localization } = props;
  const [playback, dispatch] = usePlayback();
  const [sessionName, setSessionName] = useState("");
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");

  const { phase, cursor, messages } = playback;
  const idleAction = phase.kind === "ended" ? "replay" : "play";
  const action = phase.kind === "playing" ? "pause" : idleAction;

  const openLog = async (): Promise<void> => {
    dispatch({ type: "pause", now: performance.now() });
    setOpening(true);
    setError("");

    try {
      const result = await window.caart.openLog();
      if (result.kind === OpenLogResultKinds.error) {
        setError(result.message);
      } else if (result.kind === OpenLogResultKinds.opened) {
        setSessionName(result.name);
        dispatch({ type: "load", messages: result.messages });
      }
    } catch {
      setError(localization.text.openError);
    } finally {
      setOpening(false);
    }
  };

  const togglePlayback = (): void => {
    dispatch({ type: action === "pause" ? "pause" : "play", now: performance.now() });
  };

  return (
    <Stack h="100dvh" gap={0} bg="gray.0">
      <SessionHeader
        sessionName={sessionName}
        opening={opening}
        openLabel={localization.text.openLog}
        onOpen={() => void openLog()}
      />
      <Divider />
      {error && (
        <Alert color="red" radius={0} role="alert">
          {error}
        </Alert>
      )}
      <Conversation messages={messages} shown={cursor} localization={localization} />
      <Divider />
      <PlaybackControls
        action={action}
        shown={cursor}
        total={messages.length}
        disabled={opening || messages.length === 0}
        localization={localization}
        onToggle={togglePlayback}
      />
    </Stack>
  );
};
