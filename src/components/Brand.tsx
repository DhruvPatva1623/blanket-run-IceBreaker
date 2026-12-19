import type { Role } from "../lib/role";

/** Woven-blanket brand mark: a navy tile threaded with cream, clay and gold. */
export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-[3px] ${className}`}
    >
      <svg viewBox="0 0 32 32" className="h-full w-full">
        <rect width="32" height="32" fill="#142230" />
        <rect x="0" y="4" width="32" height="2" fill="#f2ecdf" opacity="0.45" />
        <rect x="0" y="8" width="32" height="4" fill="#f2ecdf" />
        <rect x="0" y="13" width="32" height="5" fill="#b8431f" />
        <rect x="0" y="19" width="32" height="4" fill="#f2ecdf" />
        <rect x="0" y="24" width="32" height="4" fill="#c98f2c" />
        <rect x="6.5" y="0" width="1.4" height="32" fill="#142230" opacity="0.32" />
        <rect x="15.3" y="0" width="1.4" height="32" fill="#142230" opacity="0.32" />
        <rect x="24.1" y="0" width="1.4" height="32" fill="#142230" opacity="0.32" />
      </svg>
    </span>
  );
}

const ICONS: Record<Role, string> = {
  // Collection point — warehouse roof
  POINT: "M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9.5Z",
  // Shelter — house
  SHELTER: "M4 11 12 4l8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8Zm5 9v-6h6v6",
  // Volunteer — delivery van
  VOLUNTEER: "M3 7h11v8H3V7Zm11 3h4l3 3v2h-7v-5ZM6.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  // Donor — heart
  DONOR: "M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9Z",
  // Coordinator — clipboard check
  COORDINATOR: "M9 5h6M8 4h8v3H8V4Zm-2 3h12v13H6V7Zm3 7 2 2 4-4",
};

export function RoleIcon({ role, className = "h-10 w-10" }: { role: Role; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-[3px] border border-ink/20 bg-paper-2 text-ink ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-[56%] w-[56%]">
        <path
          d={ICONS[role]}
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
