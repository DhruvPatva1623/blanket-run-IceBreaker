import { existsSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Demo mode lets the current screens be previewed without an AWS backend.
// It turns on for `--mode demo` or whenever amplify_outputs.json is missing.
const demoMode = (mode: string) => mode === "demo" || !existsSync("amplify_outputs.json");

/** Lets the demo build compile when amplify_outputs.json has not been generated yet. */
function stubOutputsPlugin() {
  const virtualId = "\0virtual:amplify_outputs";
  return {
    name: "stub-amplify-outputs",
    resolveId(source: string) {
      if (source.endsWith("amplify_outputs.json")) return virtualId;
    },
    load(id: string) {
      if (id === virtualId) return "export default {};";
    },
  };
}

export default defineConfig(({ mode }) => {
  const demo = demoMode(mode);
  return {
    plugins: [react(), tailwindcss(), ...(demo ? [stubOutputsPlugin()] : [])],
    define: {
      __DEMO_MODE__: JSON.stringify(demo),
    },
  };
});
