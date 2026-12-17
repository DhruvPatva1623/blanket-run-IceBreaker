import { generateClient } from "aws-amplify/data";
import type { Schema } from "../../amplify/data/resource";
import { configureAmplify } from "./amplify";
import { createDemoClient } from "../demo/demoClient";

type Client = ReturnType<typeof generateClient<Schema>>;

function createRealClient(): Client {
  configureAmplify();
  return generateClient<Schema>();
}

// Demo mode swaps the AppSync client for a local, browser-backed one so the
// screens can be previewed without AWS credentials.
export const client: Client = __DEMO_MODE__
  ? (createDemoClient() as unknown as Client)
  : createRealClient();
