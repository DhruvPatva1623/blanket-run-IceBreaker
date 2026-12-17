import { defineFunction } from "@aws-amplify/backend";

export const submitSurvey = defineFunction({
  name: "submit-survey",
  timeoutSeconds: 10,
  resourceGroupName: "data",
});
