import "@mantine/core/styles.css";
import { Alert, MantineProvider } from "@mantine/core";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ReplayScreen } from "./components/ReplayScreen";
import { theme } from "./theme";

const root = createRoot(document.getElementById("root")!);

const initialize = async (): Promise<void> => {
  const localization = await window.caart?.getLocalization().catch(() => undefined);
  if (localization) document.documentElement.lang = localization.language;

  root.render(
    <StrictMode>
      <MantineProvider
        theme={theme}
        forceColorScheme="light"
        withCssVariables={false}
        withGlobalClasses={false}
      >
        {localization ? (
          <ReplayScreen localization={localization} />
        ) : (
          <Alert color="red" role="alert">
            CAART could not start.
          </Alert>
        )}
      </MantineProvider>
    </StrictMode>,
  );
};

void initialize();
