/// <reference types="vite/client" />

declare const __DEMO_MODE__: boolean;

declare module "*amplify_outputs.json" {
  const outputs: Record<string, unknown>;
  export default outputs;
}
