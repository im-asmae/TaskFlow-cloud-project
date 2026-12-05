import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, "..", "");
  const target = env.VITE_PROXY_TARGET || "http://127.0.0.1:8000";
  return {
    plugins: [react()],
    // En développement, /api est redirigé vers FastAPI (comme Nginx en production)
    server: { port: 5173, proxy: { "/api": target } },
  };
});
