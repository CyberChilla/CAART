import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const productionContentSecurityPolicy = "default-src 'none'; script-src 'self'; style-src 'self'";
const developmentContentSecurityPolicy =
  "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws://127.0.0.1:5173";

export default defineConfig(({ command }) => ({
  root: "ui",
  base: "./",
  plugins: [
    react(),
    {
      name: "caart-content-security-policy",
      transformIndexHtml: {
        order: "post",
        handler: (html: string) =>
          html.replace(
            "__CAART_CONTENT_SECURITY_POLICY__",
            command === "serve"
              ? developmentContentSecurityPolicy
              : productionContentSecurityPolicy,
          ),
      },
    },
  ],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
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
}));
