import { defineAuth } from "@aws-amplify/backend";

/**
 * Email + password sign-in. The user's role lives in the UserProfile
 * data model (picked once on first sign-in), not in Cognito.
 */
export const auth = defineAuth({
  loginWith: { email: true },
});
