import type { CaartApi } from "../src/contracts.js";

declare global {
  interface Window {
    caart: CaartApi;
  }
}
