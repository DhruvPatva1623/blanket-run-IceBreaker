import { Link } from "../../router";
import { buttonPrimary, buttonSecondary, container } from "../ui";

export function NotFoundPage() {
  return (
    <section className="paper-weave border-b border-line">
      <div className={`${container} py-20 sm:py-28`}>
        <p className="kicker">Error 404 / Off the board</p>
        <p className="mt-8 font-display text-[5.5rem] font-medium leading-none tracking-[-0.04em] text-clay sm:text-[8rem]">
          404
        </p>
        <h1 className="mt-3 max-w-2xl font-display text-[2.4rem] font-medium leading-[1.02] tracking-[-0.025em] text-ink sm:text-[3.25rem]">
          This page isn&apos;t on the board.
        </h1>
        <p className="mt-5 max-w-md text-[15.5px] leading-relaxed text-ink-2">
          The link may be outdated, or the page may have moved. Head back to the homepage or open the
          live board to pick up where you left off.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className={buttonPrimary}>
            Back to home
          </Link>
          <Link to="/app" className={buttonSecondary}>
            Open the app
          </Link>
        </div>
        <div className="mt-12 flex flex-wrap gap-x-7 gap-y-2 border-t border-ink/15 pt-5 text-[12.5px] font-semibold text-clay-dark">
          <Link to="/how-it-works" className="transition hover:text-ink">
            How it works
          </Link>
          <Link to="/privacy" className="transition hover:text-ink">
            Privacy Policy
          </Link>
          <Link to="/contact" className="transition hover:text-ink">
            Contact
          </Link>
        </div>
      </div>
    </section>
  );
}
