import { defineConfig } from "vite";

export default defineConfig({
  cacheDir: process.env.FRONTEND_CACHE_DIR ?? "node_modules/.vite",
});
