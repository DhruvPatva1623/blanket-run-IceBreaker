import { generateClient } from "aws-amplify/data";
import type { Schema } from "../../amplify/data/resource";
import "./amplify";

export const client = generateClient<Schema>();
