import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { validateEnv } from "./src/lib/env.ts";

const WASMOON_NODE_BUILTINS = ["module", "url"];

export default defineConfig({
  build: {
    assetsInlineLimit: 0,
    rolldownOptions: {
      external: WASMOON_NODE_BUILTINS,
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor-react",
              test: /[\\/]node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
            },
            {
              name: "vendor-supabase",
              test: /[\\/]node_modules[\\/]@supabase[\\/]/,
            },
          ],
        },
      },
    },
  },
  worker: {
    rolldownOptions: {
      external: WASMOON_NODE_BUILTINS,
    },
  },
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
