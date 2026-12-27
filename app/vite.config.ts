/// <reference types="vitest/config" />
import { defineConfig } from "vite";

// Relative base so the built bundle can be embedded anywhere
// (website/public/app/ on GitHub Pages, a local file server, or a sandboxed iframe).
export default defineConfig({
  base: "./",
  build: {
    outDir: "dist",
    assetsDir: "assets",
    target: "es2022",
    sourcemap: false,
  },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.ts"],
    globals: true,
    restoreMocks: true,
  },
});
