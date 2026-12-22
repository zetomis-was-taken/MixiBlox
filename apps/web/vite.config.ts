import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { validateEnv } from "./src/lib/env";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "validate-env",
      configResolved(config) {
        validateEnv(config.env);
      },
    },
  ],
});
