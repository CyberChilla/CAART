import { ActionIcon, Box, Group, SegmentedControl, Slider, Stack, Text } from "@mantine/core";
import {
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
  IconPlayerSkipBackFilled,
  IconPlayerSkipForwardFilled,
  IconReload,
} from "@tabler/icons-react";
import type { Localization } from "../../src/localization.js";
import { PlaybackSpeeds, type PlaybackSpeed } from "../../src/playback.mjs";

const icons = {
  play: IconPlayerPlayFilled,
  pause: IconPlayerPauseFilled,
  replay: IconReload,
};

const speedOptions = Object.values(PlaybackSpeeds).map((value) => ({ value, label: `${value}×` }));

interface PlaybackControlsProps {
  action: keyof typeof icons;
  shown: number;
  total: number;
  speed: PlaybackSpeed;
  disabled: boolean;
  localization: Localization;
  onToggle: () => void;
  onSeek: (cursor: number) => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
}

export const PlaybackControls = (props: PlaybackControlsProps) => {
  const { action, shown, total, speed, disabled, localization, onToggle, onSeek, onSpeedChange } =
    props;
  const { language, text } = localization;
  const numberFormat = new Intl.NumberFormat(language);
  const shownText = numberFormat.format(shown);
  const totalText = numberFormat.format(total);
  const progressText = text.progressCount
    .replace("{shown}", shownText)
    .replace("{total}", totalText);
  const Icon = icons[action];

  return (
    <Box component="footer" bg="white" px="xl" py="sm">
      <Stack w="100%" maw={736} mx="auto" gap="xs">
        <Group wrap="nowrap">
          <Slider
            flex={1}
            color="indigo"
            size="sm"
            min={0}
            max={total || 1}
            value={shown}
            disabled={disabled}
            label={null}
            thumbLabel={text.position}
            thumbValueText={progressText}
            onChange={onSeek}
          />
          <Text size="sm" c="gray.7" aria-hidden="true" style={{ whiteSpace: "nowrap" }}>
            {shownText} / {totalText}
          </Text>
        </Group>
        <Group justify="space-between">
          <Group gap={4} wrap="nowrap">
            <ActionIcon
              type="button"
              variant="subtle"
              aria-label={text.previousMessage}
              title={text.previousMessage}
              disabled={disabled || shown === 0}
              onClick={() => onSeek(shown - 1)}
            >
              <IconPlayerSkipBackFilled size={18} aria-hidden="true" />
            </ActionIcon>
            <ActionIcon
              type="button"
              aria-label={text[action]}
              title={text[action]}
              disabled={disabled}
              onClick={onToggle}
            >
              <Icon size={18} aria-hidden="true" />
            </ActionIcon>
            <ActionIcon
              type="button"
              variant="subtle"
              aria-label={text.nextMessage}
              title={text.nextMessage}
              disabled={disabled || shown === total}
              onClick={() => onSeek(shown + 1)}
            >
              <IconPlayerSkipForwardFilled size={18} aria-hidden="true" />
            </ActionIcon>
          </Group>
          <SegmentedControl
            aria-label={text.speed}
            size="xs"
            data={speedOptions}
            value={speed}
            disabled={disabled}
            onChange={onSpeedChange}
          />
        </Group>
      </Stack>
    </Box>
  );
};
