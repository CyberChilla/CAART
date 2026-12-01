import { ActionIcon, Button, Paper, createTheme } from "@mantine/core";

export const theme = createTheme({
  components: {
    Button: Button.extend({ defaultProps: { radius: "md", variant: "default" } }),
    ActionIcon: ActionIcon.extend({ defaultProps: { color: "indigo", radius: "md", size: "xl" } }),
    Paper: Paper.extend({ defaultProps: { radius: "md", p: "sm", withBorder: true } }),
  },
});
