import { defineConfig } from "vite";

export default defineConfig({
  root: "ui",
  base: "./",
  build: {
    outDir: "../dist/ui",
    emptyOutDir: true,
    modulePreload: { polyfill: false },
    license: { fileName: "THIRD_PARTY_NOTICES.md" },
    rolldownOptions: {
      onwarn: (warning, warn) => {
        // Electron の画面はクライアントで描画するため、依存の use client は実行時に不要
        if (warning.code === "MODULE_LEVEL_DIRECTIVE" && warning.message.includes('"use client"')) {
          return;
        }
        warn(warning);
      },
    },
  },
});
