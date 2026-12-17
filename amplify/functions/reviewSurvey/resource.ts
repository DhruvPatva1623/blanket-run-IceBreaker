import { defineFunction } from "@aws-amplify/backend";

export const reviewSurvey = defineFunction({
  name: "review-survey",
  timeoutSeconds: 10,
  resourceGroupName: "data",
});
