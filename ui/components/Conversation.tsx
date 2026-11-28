import { Box, Center, ScrollArea, Stack, Text, Title } from "@mantine/core";
import { useLayoutEffect, useMemo, useRef } from "react";
import type { ReplayMessage } from "../../src/contracts.js";
import type { Localization } from "../../src/localization.js";
import { ChatMessage } from "./ChatMessage";

interface ConversationProps {
  messages: readonly ReplayMessage[];
  shown: number;
  localization: Localization;
}

export const Conversation = (props: ConversationProps) => {
  const { messages, shown, localization } = props;
  const { language, text } = localization;
  const viewport = useRef<HTMLDivElement>(null);
  const followLatest = useRef(true);
  const previousCount = useRef(0);
  const timeFormat = useMemo(
    () =>
      new Intl.DateTimeFormat(language, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    [language],
  );

  useLayoutEffect(() => {
    if (shown < previousCount.current) followLatest.current = true;
    previousCount.current = shown;
    if (followLatest.current && viewport.current) {
      viewport.current.scrollTop = viewport.current.scrollHeight;
    }
  }, [shown]);

  const trackScroll = ({ y }: { y: number }): void => {
    const element = viewport.current;
    if (element) followLatest.current = element.scrollHeight - element.clientHeight - y < 40;
  };

  const ready = messages.length > 0;
  return (
    <Box component="main" aria-label={text.conversation} flex={1} mih={0}>
      {shown === 0 ? (
        <Center h="100%" p="lg">
          <Stack gap="xs" ta="center">
            <Title order={2} size="h4">
              {ready ? text.readyTitle : text.emptyTitle}
            </Title>
            <Text size="sm" c="gray.7">
              {ready ? text.readyHint : text.emptyHint}
            </Text>
          </Stack>
        </Center>
      ) : (
        <ScrollArea
          h="100%"
          type="auto"
          viewportRef={viewport}
          onScrollPositionChange={trackScroll}
        >
          <Stack
            component="ol"
            w="100%"
            maw={800}
            my={0}
            mx="auto"
            px="lg"
            py="xl"
            gap="lg"
            style={{ listStyle: "none" }}
          >
            {messages.slice(0, shown).map((message, index) => (
              <ChatMessage
                key={index}
                message={message}
                userLabel={text.user}
                timeFormat={timeFormat}
              />
            ))}
          </Stack>
        </ScrollArea>
      )}
    </Box>
  );
};
