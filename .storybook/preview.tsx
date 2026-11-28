import "@mantine/core/styles.css";
import { MantineProvider } from "@mantine/core";
import type { Preview } from "@storybook/react-vite";
import { theme } from "../ui/theme";

const preview: Preview = {
  decorators: [
    (Story) => (
      <MantineProvider
        theme={theme}
        forceColorScheme="light"
        withCssVariables={false}
        withGlobalClasses={false}
      >
        <Story />
      </MantineProvider>
    ),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
