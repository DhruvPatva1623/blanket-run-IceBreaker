import { Link } from "../../router";
import { buttonPrimary, buttonSecondary, container } from "../ui";

export function NotFoundPage() {
  return (
    <section className={`${container} flex flex-col items-center py-20 text-center sm:py-28`}>
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">Error 404</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-stone-900 sm:text-5xl">
        This page isn&apos;t on the board.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-stone-600 sm:text-base">
        The link may be outdated, or the page may have moved. Head back to the homepage or open the
        live board to pick up where you left off.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className={buttonPrimary}>
          Back to home
        </Link>
        <Link to="/app" className={buttonSecondary}>
          Open the app
        </Link>
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-semibold text-teal-700">
        <Link to="/how-it-works" className="hover:underline">
          How it works
        </Link>
        <Link to="/privacy" className="hover:underline">
          Privacy Policy
        </Link>
        <Link to="/contact" className="hover:underline">
          Contact
        </Link>
      </div>
    </section>
  );
}
