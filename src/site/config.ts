import type { Role } from "../lib/role";

/** Site-wide details used across the public website and legal pages. */
export const SITE = {
  name: "Blanket Run",
  tagline: "Community logistics, coordinated",
  description:
    "Blanket Run connects donors, collection points, shelters and volunteers on one live board so every contribution is tracked from donation to verified delivery.",
  email: "hello@blanketrun.org",
  privacyEmail: "privacy@blanketrun.org",
  grievanceEmail: "grievance@blanketrun.org",
  region: "India",
  effectiveDate: "18 December 2026",
  lastUpdated: "18 December 2026",
} as const;

export type NavItem = { label: string; to: string };

export const PRIMARY_NAV: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "How it works", to: "/how-it-works" },
  { label: "Roles", to: "/roles" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export const LEGAL_NAV: NavItem[] = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms of Use", to: "/terms" },
  { label: "Cookie Policy", to: "/cookies" },
  { label: "Accessibility", to: "/accessibility" },
];

export const APP_ROUTES = ["/app", "/login", "/signin"];

export const PAGE_META: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Community logistics, coordinated",
    description: SITE.description,
  },
  "/how-it-works": {
    title: "How it works",
    description:
      "Follow a contribution from donation to verified delivery and see the safeguards that keep the Blanket Run board accurate and accountable.",
  },
  "/roles": {
    title: "Roles",
    description:
      "Collection points, shelters, volunteers, donors and coordinators each get a focused workspace on the Blanket Run live board.",
  },
  "/about": {
    title: "About",
    description:
      "Blanket Run is a community logistics platform built to make every donation traceable from collection point to doorstep.",
  },
  "/contact": {
    title: "Contact",
    description: "Get in touch with the Blanket Run team for support, partnerships, privacy requests or feedback.",
  },
  "/privacy": {
    title: "Privacy Policy",
    description:
      "How Blanket Run collects, uses, protects and retains personal and operational information, and the choices you have.",
  },
  "/terms": {
    title: "Terms of Use",
    description: "The rules for using the Blanket Run platform, accounts, roles and contribution records.",
  },
  "/cookies": {
    title: "Cookie Policy",
    description: "Which cookies and browser storage Blanket Run uses, why, and how you can control them.",
  },
  "/accessibility": {
    title: "Accessibility",
    description: "Blanket Run's commitment to an accessible, usable platform for every role and device.",
  },
  "/app": {
    title: "Open the app",
    description: "Sign in to Blanket Run or open the preview build to explore the live board.",
  },
};

const ROLE_SLUGS: Record<Role, string> = {
  POINT: "collection-point",
  SHELTER: "shelter",
  VOLUNTEER: "volunteer",
  DONOR: "donor",
  COORDINATOR: "coordinator",
};

export function roleSlug(role: Role): string {
  return ROLE_SLUGS[role];
}
