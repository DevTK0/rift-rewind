import { defineConfig } from "vite";
import path from "path";

export default defineConfig({
  build: {
    lib: {
      entry: path.resolve(__dirname, "src/index.ts"),
      formats: ["es"],
      fileName: () => "index.js",
    },
    rollupOptions: {
      external: ["convex"],
    },
    target: "node18",
    outDir: "dist",
  },
  resolve: {
    alias: {
      "@workspace/database": path.resolve(__dirname, "../../packages/database"),
    },
  },
});
