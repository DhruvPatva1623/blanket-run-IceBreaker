import { defineFunction } from "@aws-amplify/backend";

export const allocateSurvey = defineFunction({
  name: "allocate-survey",
  timeoutSeconds: 15,
  resourceGroupName: "data",
});
