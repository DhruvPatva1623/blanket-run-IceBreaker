import { defineFunction } from "@aws-amplify/backend";

export const markDelivered = defineFunction({
  name: "mark-delivered",
  timeoutSeconds: 10,
  // Lives in the data stack: it is a resolver AND reads the tables directly,
  // which would otherwise be a circular dependency between nested stacks.
  resourceGroupName: "data",
});
