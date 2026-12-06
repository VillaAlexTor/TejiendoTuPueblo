import react from "@vitejs/plugin-react";
import { defineConfig, type PreviewServer, type ViteDevServer } from "vite";

function serveFreshAudio({ middlewares }: ViteDevServer | PreviewServer) {
  middlewares.use("/audio", (request, response, next) => {
    if (request.method === "GET" || request.method === "HEAD") {
      // A cached validator can outlive the audio bytes it refers to.
      delete request.headers["if-none-match"];
      delete request.headers["if-modified-since"];
      response.setHeader("Cache-Control", "no-store");
    }
    next();
  });
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: "local-audio-cache",
      configureServer: serveFreshAudio,
      configurePreviewServer: serveFreshAudio,
    },
  ],
  server: {
    proxy: {
      "/api": "http://localhost:8080",
    },
  },
});
