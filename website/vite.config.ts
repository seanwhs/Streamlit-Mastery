/// <reference types="vitest/config" />
import { copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/**
 * GitHub Pages guarantee: dist/index.html is copied to dist/404.html so
 * unknown routes fall back to the SPA router on project pages.
 */
function copy404(): Plugin {
  return {
    name: "copy-404-for-spas",
    closeBundle() {
      const dist = fileURLToPath(new URL("./dist", import.meta.url));
      copyFileSync(`${dist}/index.html`, `${dist}/404.html`);
    },
  };
}

export default defineConfig(() => ({
  // `VITE_BASE=/repo-name/ npm run build` for GitHub Pages project sites;
  // default "/" keeps local preview predictable.
  base: process.env.VITE_BASE ?? "/",
  plugins: [react(), copy404()],
  build: {
    target: "es2022",
    sourcemap: false,
  },
  test: {
    environment: "jsdom",
    globals: true,
    css: false,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
  },
}));
