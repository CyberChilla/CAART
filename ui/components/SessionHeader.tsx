import { Button, Group, Text, Title } from "@mantine/core";

interface SessionHeaderProps {
  sessionName: string;
  openLabel: string;
  opening: boolean;
  onOpen: () => void;
}

export const SessionHeader = (props: SessionHeaderProps) => {
  const { sessionName, openLabel, opening, onOpen } = props;
  return (
    <Group component="header" bg="white" px="xl" py="sm" gap="md" wrap="nowrap">
      <Title order={1} size="h4" lts="0.06em">
        CAART
      </Title>
      <Text title={sessionName} size="sm" c="gray.7" flex={1} miw={0} truncate>
        {sessionName}
      </Text>
      <Button type="button" loading={opening} onClick={onOpen}>
        {openLabel}
      </Button>
    </Group>
  );
};
