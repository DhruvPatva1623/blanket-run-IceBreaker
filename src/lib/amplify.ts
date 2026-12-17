import { Amplify } from "aws-amplify";
import outputs from "../../amplify_outputs.json";

// Configure once, before any client is created. `amplify_outputs.json` is
// written by `npx ampx sandbox` (or the Amplify Hosting build) and is gitignored.
Amplify.configure(outputs);
