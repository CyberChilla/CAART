import { ActionIcon, Button, Paper, Progress, createTheme } from "@mantine/core";

export const theme = createTheme({
  components: {
    Button: Button.extend({ defaultProps: { radius: "md", variant: "default" } }),
    ActionIcon: ActionIcon.extend({ defaultProps: { color: "indigo", radius: "md", size: "xl" } }),
    Paper: Paper.extend({ defaultProps: { radius: "md", p: "sm", withBorder: true } }),
    ProgressRoot: Progress.Root.extend({ defaultProps: { size: "sm", radius: "xl" } }),
    ProgressSection: Progress.Section.extend({ defaultProps: { color: "indigo" } }),
  },
});
