import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/k8s": {
        target: "https://158.160.111.212",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/k8s/, ""),
      },
    },
  },
});
