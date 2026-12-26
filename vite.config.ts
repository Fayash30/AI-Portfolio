import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { byteVitePlugin } from "./server/byteVite.ts";

export default defineConfig(({ mode }) => {
  // Deliberately server-side. No VITE_ prefix, no define() injection.
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [
      react(),
      byteVitePlugin(process.env.GROQ_API_KEY || env.GROQ_API_KEY, process.env.GROQ_MODEL || env.GROQ_MODEL),
    ],
  };
});
