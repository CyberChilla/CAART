import { Group, Paper, Stack, Text } from "@mantine/core";
import { memo } from "react";
import { Roles, type ReplayMessage } from "../../src/contracts.js";

interface ChatMessageProps {
  message: ReplayMessage;
  userLabel: string;
  timeFormat: Intl.DateTimeFormat;
}

const ChatMessageView = (props: ChatMessageProps) => {
  const { message, userLabel, timeFormat } = props;
  const isUser = message.role === Roles.user;
  return (
    <Stack component="li" align={isUser ? "flex-end" : "flex-start"} gap={4}>
      <Group gap="xs" px={4}>
        <Text span fw={650} size="xs">
          {isUser ? userLabel : "Codex"}
        </Text>
        {message.timestamp !== null && (
          <Text
            component="time"
            dateTime={new Date(message.timestamp).toISOString()}
            size="xs"
            c="gray.7"
          >
            {timeFormat.format(message.timestamp)}
          </Text>
        )}
      </Group>
      <Paper bg={isUser ? "indigo.0" : "white"} maw="min(92%, 660px)">
        <Text size="sm" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          {message.text}
        </Text>
      </Paper>
    </Stack>
  );
};

export const ChatMessage = memo(ChatMessageView);
