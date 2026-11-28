import type { Localization } from "./localization.js";

export const Roles = {
  user: "user",
  assistant: "assistant",
} as const;

export type Role = (typeof Roles)[keyof typeof Roles];

export interface ReplayMessage {
  readonly role: Role;
  readonly text: string;
  readonly timestamp: number | null;
}

export const OpenLogResultKinds = {
  opened: "opened",
  cancelled: "cancelled",
  error: "error",
} as const;

export type OpenLogResultKind = (typeof OpenLogResultKinds)[keyof typeof OpenLogResultKinds];

export type OpenLogResult =
  | {
      readonly kind: typeof OpenLogResultKinds.opened;
      readonly name: string;
      readonly messages: readonly ReplayMessage[];
    }
  | { readonly kind: typeof OpenLogResultKinds.cancelled }
  | { readonly kind: typeof OpenLogResultKinds.error; readonly message: string };

export interface CaartApi {
  getLocalization(): Promise<Localization>;
  openLog(): Promise<OpenLogResult>;
}
