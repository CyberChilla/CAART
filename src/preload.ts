import { contextBridge, ipcRenderer } from "electron";
import type { CaartApi } from "./contracts.js";

const api: CaartApi = {
  getLocalization: () => ipcRenderer.invoke("caart:localization"),
  openLog: () => ipcRenderer.invoke("caart:open-log"),
};

contextBridge.exposeInMainWorld("caart", api);
