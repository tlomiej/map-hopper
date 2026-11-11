import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Builds the GeoLibre bundle: geolibre-plugin/dist/index.js + style.css.
export default defineConfig({
  plugins: [react()],
  // React reads process.env.NODE_ENV. Vite's library mode does NOT replace it,
  // and GeoLibre's WebView has no `process` global — without this define the
  // plugin throws "process is not defined" as soon as GeoLibre loads it.
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  publicDir: false,
  build: {
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      formats: ["es"],
      fileName: () => "index.js",
    },
    outDir: "geolibre-plugin/dist",
    emptyOutDir: true,
    rollupOptions: {
      // Bundle everything (React included): GeoLibre loads the file as a
      // standalone ES module, so bare imports like "react" cannot resolve.
      external: [],
      output: { assetFileNames: () => "style.css" },
    },
    cssCodeSplit: false,
    sourcemap: false,
    minify: true,
  },
});
