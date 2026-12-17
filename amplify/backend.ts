import { defineBackend } from "@aws-amplify/backend";
import { PolicyStatement } from "aws-cdk-lib/aws-iam";
import { auth } from "./auth/resource";
import { data } from "./data/resource";
import { claimPickup } from "./functions/claimPickup/resource";
import { releasePickup } from "./functions/releasePickup/resource";
import { markDelivered } from "./functions/markDelivered/resource";
import { saveNeed } from "./functions/saveNeed/resource";
import { adjustStock } from "./functions/adjustStock/resource";

const backend = defineBackend({ auth, data, claimPickup, releasePickup, markDelivered, saveNeed, adjustStock });

// The resolver Lambdas talk to the Amplify-generated tables directly so they
// can use DynamoDB conditional writes (the whole point of the claim logic).
const tables = backend.data.resources.tables;
type Fn = typeof backend.claimPickup;
type TableName = "Pickup" | "Need" | "StockItem" | "UserProfile";

function grant(fn: Fn, readWrite: TableName[], readOnly: TableName[] = []) {
  for (const name of [...readWrite, ...readOnly]) {
    const t = tables[name];
    if (readWrite.includes(name)) t.grantReadWriteData(fn.resources.lambda);
    else t.grantReadData(fn.resources.lambda);
    // Secondary indexes (byNeed, byPoint, byItemType) need their own ARN.
    fn.resources.lambda.addToRolePolicy(
      new PolicyStatement({ actions: ["dynamodb:Query"], resources: [`${t.tableArn}/index/*`] }),
    );
    // e.g. STOCKITEM_TABLE, read by amplify/functions/shared/db.ts
    fn.addEnvironment(`${name.toUpperCase()}_TABLE`, t.tableName);
  }
}

grant(backend.claimPickup, ["Pickup"], ["UserProfile"]);
grant(backend.releasePickup, ["Pickup"], ["Need"]);
grant(backend.markDelivered, ["Pickup", "StockItem", "Need"]);
grant(backend.saveNeed, ["Need", "Pickup"], ["StockItem", "UserProfile"]);
grant(backend.adjustStock, ["StockItem", "Pickup"], ["Need", "UserProfile"]);
