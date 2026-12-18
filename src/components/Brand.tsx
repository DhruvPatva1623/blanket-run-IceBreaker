import type { Role } from "../lib/role";

/** Simple blanket-stack mark used in the header and preview screen. */
export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-xl bg-teal-700 text-white shadow-sm ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-[62%] w-[62%]">
        <path
          d="M4.5 8c3-2.1 5.2-2.1 7.5 0s4.5 2.1 7.5 0"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M4.5 12c3-2.1 5.2-2.1 7.5 0s4.5 2.1 7.5 0"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M4.5 16c3-2.1 5.2-2.1 7.5 0s4.5 2.1 7.5 0"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

const ICONS: Record<Role, string> = {
  // Warehouse / collection point
  POINT: "M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9.5Z",
  // Shelter / home
  SHELTER: "M4 11 12 4l8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8Zm5 9v-6h6v6",
  // Volunteer / route
  VOLUNTEER: "M3 7h11v8H3V7Zm11 3h4l3 3v2h-7v-5ZM6.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  // Donor / heart
  DONOR: "M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9Z",
  // Coordinator / clipboard check
  COORDINATOR: "M9 5h6M8 4h8v3H8V4Zm-2 3h12v13H6V7Zm3 7 2 2 4-4",
};

export function RoleIcon({ role, className = "h-10 w-10" }: { role: Role; className?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700 ${className}`}>
      <svg viewBox="0 0 24 24" fill="none" className="h-[58%] w-[58%]">
        <path
          d={ICONS[role]}
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
