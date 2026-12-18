import type { Role } from "../lib/role";

export type Step = {
  number: string;
  title: string;
  text: string;
  rule: string;
};

export const STEPS: Step[] = [
  {
    number: "01",
    title: "Contribute",
    text: "Donors record a monetary contribution or a physical item drop. Physical items are added to the stock of the collection point that received them.",
    rule: "Every contribution is recorded against the donor's account for transparency.",
  },
  {
    number: "02",
    title: "Hold and count stock",
    text: "Collection points keep live counts for blankets, jackets, food, education, hygiene and healthcare items.",
    rule: "Stock counts change only through audited adjustments.",
  },
  {
    number: "03",
    title: "Survey the community",
    text: "Volunteers record household numbers, living conditions and the primary item a community needs, with optional location coordinates.",
    rule: "Surveys stay pending until a coordinator verifies them.",
  },
  {
    number: "04",
    title: "Verify and prioritise",
    text: "Coordinators review pending surveys, approve or reject them, and rank verified communities by a vulnerability score.",
    rule: "A survey never drives allocation until it is verified.",
  },
  {
    number: "05",
    title: "Match and allocate",
    text: "Available stock is matched to verified needs. When the requested item is short, an approved substitute can be allocated instead.",
    rule: "Substitutions are labelled clearly so volunteers and donors see them.",
  },
  {
    number: "06",
    title: "Claim and deliver",
    text: "Volunteers claim an open pickup, collect it from the collection point and record the handover at the shelter or community.",
    rule: "A pickup can be claimed by one volunteer only, enforced by a conditional write.",
  },
  {
    number: "07",
    title: "Prove and record",
    text: "Deliveries carry a verification code, recipient acknowledgement and timestamp. Donors see verified delivery records.",
    rule: "Claim, delivery, survey, donation and allocation actions are written to an audit log.",
  },
];

export type Safeguard = { title: string; text: string };

export const SAFEGUARDS: Safeguard[] = [
  {
    title: "Exactly one claim",
    text: "Conditional DynamoDB writes make double claims impossible even if two volunteers tap at the same moment.",
  },
  {
    title: "Need-change warnings",
    text: "If a shelter edits or cancels a need after a pickup is claimed, the volunteer's card shows a clear warning.",
  },
  {
    title: "Survey verification",
    text: "Field surveys stay pending until a coordinator reviews them and confirms they are accurate.",
  },
  {
    title: "Priority scoring",
    text: "Verified surveys receive a transparent priority level from household size and vulnerability indicators.",
  },
  {
    title: "Delivery proof",
    text: "Pickups carry a verification code; completed deliveries record the recipient and time of handover.",
  },
  {
    title: "Audit trail",
    text: "Important actions are logged with the actor, entity and time, and visible to coordinators.",
  },
];

export const PRINCIPLES: { title: string; text: string }[] = [
  {
    title: "Privacy by design",
    text: "We collect what the board needs and nothing more. Community surveys record household counts, not beneficiary identities.",
  },
  {
    title: "Least privilege",
    text: "Each role sees and changes only what its work requires. Roles are locked after one-time setup.",
  },
  {
    title: "Human verification",
    text: "Field data is reviewed by a coordinator before it can influence allocation or donor reporting.",
  },
  {
    title: "Traceable decisions",
    text: "Claims, stock changes, survey reviews, allocations and deliveries leave a record.",
  },
  {
    title: "Transparency",
    text: "Donors can see how contributions are used and which communities were supported with verified deliveries.",
  },
  {
    title: "Accessibility",
    text: "The board is designed to work on low-end phones, small screens, keyboards and assistive technology.",
  },
];

export const SHARED_RULES: { title: string; text: string }[] = [
  {
    title: "Use your own account",
    text: "One account per person or organisation. Do not create duplicate accounts to claim more than your share.",
  },
  {
    title: "Protect the people you serve",
    text: "Do not enter names, phone numbers, ID numbers, medical details or other personal information in public fields or notes.",
  },
  {
    title: "Be accurate",
    text: "Post genuine needs, real stock counts and surveys collected with the community's knowledge.",
  },
  {
    title: "Respect the verification station",
    text: "Only share verification codes at handover. Recipient names confirm receipt and are not shared publicly beyond verified records.",
  },
  {
    title: "Report problems",
    text: "If a pickup is no longer needed or stock is wrong, update or release it promptly and tell your coordinator.",
  },
  {
    title: "Acceptable conduct",
    text: "No harassment, impersonation, spam, scraping or attempts to bypass access controls. See the Terms of Use.",
  },
];

export type RoleDetail = {
  slug: string;
  summary: string;
  canDo: string[];
  responsibilities: string[];
};

export const ROLE_DETAILS: Record<Role, RoleDetail> = {
  POINT: {
    slug: "collection-point",
    summary: "Hold donated items and keep stock counts accurate so volunteers know what is available.",
    canDo: [
      "Create your collection point with a name and directions.",
      "List stock by item type and adjust counts as items arrive.",
      "See how many units are promised to open and claimed pickups.",
    ],
    responsibilities: [
      "Keep counts current after every drop-off or handover.",
      "Do not share personal details of donors or visitors in the point's public fields.",
      "Hold items in safe, dry conditions until a volunteer collects them.",
    ],
  },
  SHELTER: {
    slug: "shelter",
    summary: "Ask for what the people you serve need, and keep requests up to date.",
    canDo: [
      "Post needs by item type and quantity.",
      "Edit the quantity or cancel a need if circumstances change.",
      "Follow deliveries as they are claimed and completed.",
    ],
    responsibilities: [
      "Post genuine needs only, based on real demand.",
      "Update or cancel a need promptly; volunteers on the way are warned automatically.",
      "Do not include beneficiary names or other personal details in need descriptions.",
    ],
  },
  VOLUNTEER: {
    slug: "volunteer",
    summary: "Survey communities, claim pickups and deliver items with proof of handover.",
    canDo: [
      "See open pickups sorted with collection point and destination.",
      "Claim one pickup at a time, with a verification code to share at handover.",
      "Submit community surveys for coordinator verification.",
      "Mark a pickup delivered with the recipient's acknowledgement.",
    ],
    responsibilities: [
      "Collect and deliver only what is recorded in the pickup.",
      "Report need changes or release a pickup if you cannot complete it.",
      "Submit surveys collected with the community's consent and without personal identifiers.",
      "Share the verification code only when the items are handed over.",
    ],
  },
  DONOR: {
    slug: "donor",
    summary: "Contribute money or physical items and follow your impact with verified records.",
    canDo: [
      "Record a monetary contribution and optional category budget preferences.",
      "Record physical items dropped at a collection point.",
      "See totals, preferences, communities supported and verified delivery records.",
    ],
    responsibilities: [
      "Provide accurate contribution details.",
      "Understand that contribution records are bookkeeping entries: the platform does not process payments or issue tax receipts.",
      "Physical items should be delivered to the selected collection point.",
    ],
  },
  COORDINATOR: {
    slug: "coordinator",
    summary: "Verify field surveys, prioritise communities and allocate available stock fairly.",
    canDo: [
      "Review pending surveys and approve or reject them with a note.",
      "See verified communities ranked by vulnerability score.",
      "Allocate available stock, including labelled substitutes when an item is short.",
      "Review the recent activity audit trail.",
    ],
    responsibilities: [
      "Verify that a survey is accurate before approving it.",
      "Record a reason when rejecting a survey.",
      "Allocate stock in priority order and confirm substitutes are appropriate.",
    ],
  },
};

export const FAQS: { q: string; a: string }[] = [
  {
    q: "Is Blanket Run an emergency service?",
    a: "No. Blanket Run coordinates donated supplies. If someone is in immediate danger or needs urgent medical help, contact local emergency services or a hospital first.",
  },
  {
    q: "Does Blanket Run collect money or process payments?",
    a: "No. Donors record monetary contributions they have made directly to the relief effort so the board can show how resources are used. The platform does not process payments, hold funds or issue tax receipts.",
  },
  {
    q: "Who can see the board?",
    a: "Only signed-in accounts with a chosen role. Each role sees the workspace it needs: collection points manage stock, shelters post needs, volunteers claim pickups, donors see transparency records and coordinators verify and allocate. Your email address is never shown to other users.",
  },
  {
    q: "How are communities prioritised?",
    a: "Volunteers submit a survey with household counts and vulnerability indicators. A coordinator verifies it, after which it receives a priority score and level. Only verified surveys can be allocated stock.",
  },
  {
    q: "What happens if a shelter changes a need after a volunteer claims it?",
    a: "The pickup is flagged as changed. The volunteer sees a warning on their card with the updated quantity, or a cancellation notice letting them release the pickup.",
  },
  {
    q: "What personal data do you store?",
    a: "Your sign-in email (managed by Amazon Cognito), display name, role and the operational records you create. Community surveys record household counts, not beneficiary identities. Read the Privacy Policy for the full detail.",
  },
  {
    q: "Is preview mode connected to AWS?",
    a: "No. The preview build stores its sample data in your browser only. The production build uses Amazon Cognito, AWS AppSync, AWS Lambda and Amazon DynamoDB.",
  },
];
