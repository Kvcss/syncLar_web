import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    allowedHosts: [".nip.io", ".localhost"],

    proxy: {
      "/public": {
        target: "http://127.0.0.1:3001",
        changeOrigin: false,
        secure: false,
      },
      "/auth": {
        target: "http://127.0.0.1:3001",
        changeOrigin: false,
        secure: false,
      },
      "/api": {
        target: "http://127.0.0.1:3001",
        changeOrigin: false,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
