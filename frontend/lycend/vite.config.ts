import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

const port = Number(process.env.PORT) || 5173;
const basePath = process.env.BASE_PATH || "/";

const extraPlugins: any[] = [];

if (process.env.NODE_ENV !== "production" && process.env.REPL_ID) {
  import("@replit/vite-plugin-cartographer")
    .then((mod) => {
      extraPlugins.push(
        mod.cartographer({
          root: path.resolve(__dirname, ".."),
        })
      );
    })
    .catch(() => {});

  import("@replit/vite-plugin-dev-banner")
    .then((mod) => {
      extraPlugins.push(mod.devBanner());
    })
    .catch(() => {});
}

export default defineConfig({
  cacheDir: "/tmp/vite-cache",

  base: basePath,

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),

      "@shared": path.resolve(__dirname, "./src/shared"),
      "@ui": path.resolve(__dirname, "./src/shared/ui"),
      "@hooks": path.resolve(__dirname, "./src/shared/hooks"),
      "@lib": path.resolve(__dirname, "./src/shared/lib"),

      // ✔️ CORRETO AGORA (baseado no teu terminal)
      "@providers": path.resolve(__dirname, "./src/app/providers/context"),

      "@pages": path.resolve(__dirname, "./src/pages"),
      "@features": path.resolve(__dirname, "./src/features"),
      "@entities": path.resolve(__dirname, "./src/entities"),

      "@assets": path.resolve(__dirname, "..", "..", "attached_assets"),
    },

    dedupe: ["react", "react-dom"],
  },

  plugins: [
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    ...extraPlugins,
  ],

  root: path.resolve(__dirname),

  build: {
    outDir: path.resolve(__dirname, "dist"),
    emptyOutDir: true,
  },

  server: {
    port,
    host: true,

    watch: {
      usePolling: true,
      interval: 100,
    },

    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },

  preview: {
    port,
    host: true,
  },
});