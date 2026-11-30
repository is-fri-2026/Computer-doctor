import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "src/frontend",
  plugins: [react()],
  base: "/Computer-doctor/",
  build: {
    outDir: "../../dist",
    emptyOutDir: true,
  },
});
