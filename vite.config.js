import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base './' so the built app loads under Electron's file:// protocol
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  build: { outDir: "dist", sourcemap: false },
});
