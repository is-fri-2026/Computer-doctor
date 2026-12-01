import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "src/frontend",
  plugins: [react()],
  base: "/Computer-doctor/",
  build: {
    outDir: "../../dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), "src/frontend/index.html"),
        admin: resolve(process.cwd(), "src/frontend/admin/index.html"),
      },
    },
  },
});
