import { client } from "./client";
import type { Schema } from "../../amplify/data/resource";

export type Role = "POINT" | "SHELTER" | "VOLUNTEER" | "DONOR" | "COORDINATOR";
export type Profile = Schema["UserProfile"]["type"];

export const ROLE_OPTIONS: { value: Role; title: string; description: string }[] = [
  { value: "POINT", title: "Collection point", description: "I hold donated items and keep counts up to date." },
  { value: "SHELTER", title: "Shelter", description: "I request items for the people I serve." },
  { value: "VOLUNTEER", title: "Volunteer", description: "I survey communities and deliver items." },
  { value: "DONOR", title: "Donor", description: "I contribute money or physical items." },
  { value: "COORDINATOR", title: "Coordinator", description: "I verify surveys and allocate resources." },
];

export function roleLabel(role: Role): string {
  return ROLE_OPTIONS.find((option) => option.value === role)?.title ?? role;
}

/** The profile id is the Cognito sub, so each user has at most one. */
export async function loadProfile(userId: string): Promise<Profile | null> {
  const { data } = await client.models.UserProfile.get({ id: userId });
  return data;
}

/** One-time pick. UserProfile has no update rule, so the role is locked after this. */
export async function createProfile(userId: string, role: Role, displayName: string): Promise<Profile> {
  const { data, errors } = await client.models.UserProfile.create({ id: userId, role, displayName });
  if (errors?.length || !data) throw new Error(errors?.[0]?.message ?? "Could not save your role.");
  return data;
}
