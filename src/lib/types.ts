import type { Schema } from "../../amplify/data/resource";

export type ItemType = "BLANKET" | "JACKET";
export const ITEM_TYPES: ItemType[] = ["BLANKET", "JACKET"];

export type PointRow = Schema["Point"]["type"];
export type StockRow = Schema["StockItem"]["type"];
export type NeedRow = Schema["Need"]["type"];
export type PickupRow = Schema["Pickup"]["type"];

export function itemLabel(itemType: string | null | undefined): string {
  if (itemType === "BLANKET") return "Blankets";
  if (itemType === "JACKET") return "Jackets";
  return "Items";
}
