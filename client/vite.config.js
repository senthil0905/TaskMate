import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Check if building for Electron
const isElectron = process.env.BUILD_TARGET === 'electron';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: isElectron ? './' : '/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    sourcemap: !isElectron,
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  },
  server: {
    port: 5173,
    host: true,
    cors: true
  }
});