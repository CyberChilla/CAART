import {
  ActionIcon,
  Box,
  Group,
  SegmentedControl,
  Slider,
  Stack,
  Switch,
  Text,
} from "@mantine/core";
import { IconPlayerPauseFilled, IconPlayerPlayFilled, IconReload } from "@tabler/icons-react";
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
  skipIdleGaps: boolean;
  disabled: boolean;
  localization: Localization;
  onToggle: () => void;
  onSeek: (cursor: number) => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  onSkipIdleGapsChange: (skipIdleGaps: boolean) => void;
}

export const PlaybackControls = (props: PlaybackControlsProps) => {
  const {
    action,
    shown,
    total,
    speed,
    skipIdleGaps,
    disabled,
    localization,
    onToggle,
    onSeek,
    onSpeedChange,
    onSkipIdleGapsChange,
  } = props;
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
          <ActionIcon
            type="button"
            aria-label={text[action]}
            title={text[action]}
            disabled={disabled}
            onClick={onToggle}
          >
            <Icon size={18} aria-hidden="true" />
          </ActionIcon>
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
          <SegmentedControl
            aria-label={text.speed}
            size="xs"
            data={speedOptions}
            value={speed}
            disabled={disabled}
            onChange={onSpeedChange}
          />
          <Switch
            size="sm"
            color="indigo"
            label={text.skipIdleGaps}
            checked={skipIdleGaps}
            disabled={disabled}
            onChange={(event) => onSkipIdleGapsChange(event.currentTarget.checked)}
          />
        </Group>
      </Stack>
    </Box>
  );
};
