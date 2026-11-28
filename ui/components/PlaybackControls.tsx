import { ActionIcon, Box, Group, Progress, Text } from "@mantine/core";
import { IconPlayerPauseFilled, IconPlayerPlayFilled, IconReload } from "@tabler/icons-react";
import type { Localization } from "../../src/localization.js";

const icons = {
  play: IconPlayerPlayFilled,
  pause: IconPlayerPauseFilled,
  replay: IconReload,
};

interface PlaybackControlsProps {
  action: keyof typeof icons;
  shown: number;
  total: number;
  disabled: boolean;
  localization: Localization;
  onToggle: () => void;
}

export const PlaybackControls = (props: PlaybackControlsProps) => {
  const { action, shown, total, disabled, localization, onToggle } = props;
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
      <Group w="100%" maw={736} mx="auto" wrap="nowrap">
        <ActionIcon
          type="button"
          aria-label={text[action]}
          title={text[action]}
          disabled={disabled}
          onClick={onToggle}
        >
          <Icon size={18} aria-hidden="true" />
        </ActionIcon>
        <Progress.Root
          flex={1}
          role="progressbar"
          aria-label={text.progress}
          aria-valuemin={0}
          aria-valuemax={total || 1}
          aria-valuenow={shown}
          aria-valuetext={progressText}
        >
          <Progress.Section value={total > 0 ? (shown / total) * 100 : 0} withAria={false} />
        </Progress.Root>
        <Text size="sm" c="gray.7" aria-hidden="true" style={{ whiteSpace: "nowrap" }}>
          {shownText} / {totalText}
        </Text>
      </Group>
    </Box>
  );
};
