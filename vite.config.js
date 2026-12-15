import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

/** Dev server only: Desk "Save as default" writes the layout file. Never in builds. */
const desk3dLayoutSave = () => ({
  name: "desk3d-layout-save",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use("/__desk3d/layout", (req, res) => {
      if (req.method !== "POST") {
        res.statusCode = 405;
        res.end();
        return;
      }
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
      });
      req.on("end", () => {
        try {
          const layout = JSON.parse(body);
          const valid = layout && typeof layout === "object" &&
            Object.values(layout).every((p) => p && Number.isFinite(p.a) && Number.isFinite(p.b));
          if (!valid) throw new Error("Invalid layout");
          const file = path.resolve(server.config.root, "src/lib/desk3dLayout.json");
          fs.writeFileSync(file, `${JSON.stringify(layout, null, 2)}\n`);
          res.statusCode = 204;
          res.end();
        } catch (error) {
          res.statusCode = 400;
          res.end(String(error));
        }
      });
    });
  },
});

export default defineConfig({
  plugins: [react(), desk3dLayoutSave()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
});
