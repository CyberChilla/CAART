import { app, BrowserWindow, dialog, ipcMain } from "electron";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { OpenLogResultKinds, type OpenLogResult } from "./contracts.js";
import { selectLocalization } from "./localization.js";
import { InvalidLogLineError, readCodexLog } from "./session.js";

app.setName("CAART");

const getLocalization = () => selectLocalization(app.getPreferredSystemLanguages());

const createWindow = async (): Promise<void> => {
  const window = new BrowserWindow({
    width: 1000,
    height: 760,
    minWidth: 400,
    minHeight: 390,
    backgroundColor: "#f4f5f7",
    webPreferences: {
      preload: join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  window.webContents.on("will-navigate", (event) => event.preventDefault());

  const devServerUrl = process.env.CAART_DEV_SERVER_URL;
  if (!app.isPackaged && devServerUrl) {
    await window.loadURL(devServerUrl);
    return;
  }

  await window.loadFile(join(__dirname, "ui/index.html"));
};

app.whenReady().then(async () => {
  ipcMain.handle("caart:localization", getLocalization);
  ipcMain.handle("caart:open-log", async (event): Promise<OpenLogResult> => {
    const window = BrowserWindow.fromWebContents(event.sender);
    if (!window || event.senderFrame !== window.webContents.mainFrame) {
      return { kind: OpenLogResultKinds.cancelled };
    }

    const { language, text } = getLocalization();
    try {
      const { canceled, filePaths } = await dialog.showOpenDialog(window, {
        title: text.openLogDialog,
        defaultPath: join(process.env.CODEX_HOME || join(homedir(), ".codex"), "sessions"),
        filters: [{ name: "JSONL", extensions: ["jsonl"] }],
        properties: ["openFile", "showHiddenFiles"],
      });
      if (canceled || !filePaths[0]) return { kind: OpenLogResultKinds.cancelled };

      const filePath = filePaths[0];
      const messages = await readCodexLog(filePath);
      if (messages.length === 0) {
        return { kind: OpenLogResultKinds.error, message: text.noMessages };
      }
      return { kind: OpenLogResultKinds.opened, name: basename(filePath), messages };
    } catch (error) {
      const message =
        error instanceof InvalidLogLineError
          ? text.invalidLine.replace("{line}", error.lineNumber.toLocaleString(language))
          : text.openError;
      return { kind: OpenLogResultKinds.error, message };
    }
  });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) void createWindow();
  });
  await createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
