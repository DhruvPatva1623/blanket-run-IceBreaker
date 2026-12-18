import { existsSync, readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Demo mode lets the current screens be previewed without an AWS backend.
// It turns on for `--mode demo` or whenever a complete amplify_outputs.json is
// missing (a placeholder file without auth/data config counts as missing).
function hasRealOutputs(): boolean {
  if (!existsSync("amplify_outputs.json")) return false;
  try {
    const outputs = JSON.parse(readFileSync("amplify_outputs.json", "utf8")) as {
      auth?: unknown;
      data?: unknown;
      API?: unknown;
    };
    return Boolean(outputs && outputs.auth && (outputs.data || outputs.API));
  } catch {
    return false;
  }
}

const demoMode = (mode: string) => mode === "demo" || !hasRealOutputs();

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
