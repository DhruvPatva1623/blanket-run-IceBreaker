import { defineFunction } from "@aws-amplify/backend";

export const recordDonation = defineFunction({
  name: "record-donation",
  timeoutSeconds: 10,
  resourceGroupName: "data",
});
