import type { Localization } from "./localization.js";

export interface ReplayMessage {
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly timestamp: number | null;
}

export type OpenLogResult =
  | { kind: "opened"; name: string; messages: readonly ReplayMessage[] }
  | { kind: "cancelled" }
  | { kind: "error"; message: string };

export interface CaartApi {
  getLocalization(): Promise<Localization>;
  openLog(): Promise<OpenLogResult>;
}
