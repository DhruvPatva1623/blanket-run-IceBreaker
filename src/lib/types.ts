import type { Schema } from "../../amplify/data/resource";

export type ItemType =
  | "BLANKET"
  | "JACKET"
  | "WHEAT"
  | "RICE"
  | "FRUITS"
  | "NOTEBOOKS"
  | "SANITARY"
  | "MEDICINES"
  | "CLOTHES";

export const ITEM_TYPES: ItemType[] = [
  "BLANKET",
  "JACKET",
  "WHEAT",
  "RICE",
  "FRUITS",
  "NOTEBOOKS",
  "SANITARY",
  "MEDICINES",
  "CLOTHES",
];

export type DonationCategory = "FOOD_ESSENTIALS" | "WINTER_CLOTHING" | "EDUCATION" | "HYGIENE" | "HEALTHCARE";
export const DONATION_CATEGORIES: DonationCategory[] = [
  "FOOD_ESSENTIALS",
  "WINTER_CLOTHING",
  "EDUCATION",
  "HYGIENE",
  "HEALTHCARE",
];

export type PointRow = Schema["Point"]["type"];
export type StockRow = Schema["StockItem"]["type"];
export type NeedRow = Schema["Need"]["type"];
export type PickupRow = Schema["Pickup"]["type"];
export type DonationRow = Schema["Donation"]["type"];
export type DonorBudgetRow = Schema["DonorBudget"]["type"];
export type SurveyRow = Schema["CommunitySurvey"]["type"];
export type AuditLogRow = Schema["AuditLog"]["type"];

export function itemLabel(itemType: string | null | undefined): string {
  switch (itemType) {
    case "BLANKET":
      return "Blankets";
    case "JACKET":
      return "Jackets";
    case "WHEAT":
      return "Wheat (kg)";
    case "RICE":
      return "Rice (kg)";
    case "FRUITS":
      return "Fruits (kg)";
    case "NOTEBOOKS":
      return "Notebooks";
    case "SANITARY":
      return "Sanitary products";
    case "MEDICINES":
      return "Medicines";
    case "CLOTHES":
      return "Clothes";
    default:
      return "Items";
  }
}

export function categoryLabel(category: string | null | undefined): string {
  switch (category) {
    case "FOOD_ESSENTIALS":
      return "Food and essentials";
    case "WINTER_CLOTHING":
      return "Blankets and winter clothing";
    case "EDUCATION":
      return "Educational supplies";
    case "HYGIENE":
      return "Hygiene products";
    case "HEALTHCARE":
      return "Healthcare";
    default:
      return "General";
  }
}

export function categoryForItem(itemType: string | null | undefined): DonationCategory {
  switch (itemType) {
    case "WHEAT":
    case "RICE":
    case "FRUITS":
      return "FOOD_ESSENTIALS";
    case "BLANKET":
    case "JACKET":
    case "CLOTHES":
      return "WINTER_CLOTHING";
    case "NOTEBOOKS":
      return "EDUCATION";
    case "SANITARY":
      return "HYGIENE";
    case "MEDICINES":
      return "HEALTHCARE";
    default:
      return "FOOD_ESSENTIALS";
  }
}
