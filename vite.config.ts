import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import history from "connect-history-api-fallback";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    {
      name: "spa-history-fallback",
      configurePreviewServer(server) {
        // `vite preview` nema isti SPA fallback kao `vite dev`; bez ovoga refresh na /clanci/:id vraća 404
        server.middlewares.use(
          history({
            disableDotRule: true,
          }),
        );
      },
    },
    react(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
