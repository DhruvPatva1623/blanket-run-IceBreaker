import { Authenticator } from "@aws-amplify/ui-react";
import { RoleGate } from "../components/RoleGate";
import { BrandMark } from "../components/Brand";
import { Link } from "../router";

/**
 * Production sign-in screen (Cognito). Styled to match the official website;
 * signing in renders RoleGate, which picks the role or shows the role shell.
 */
export function RealApp() {
  return (
    <Authenticator
      className="br-auth"
      loginMechanisms={["email"]}
      components={{
        Header() {
          return (
            <div className="px-6 pb-3 pt-8 text-center sm:px-8">
              <div className="flex justify-center">
                <BrandMark className="h-12 w-12" />
              </div>
              <p className="mt-5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-clay-dark">
                Live board
              </p>
              <h1 className="mt-2 font-display text-[2rem] font-medium leading-[1.05] tracking-[-0.02em] text-ink">
                Welcome to Blanket Run
              </h1>
              <p className="mt-2 text-[13.5px] text-muted">
                Sign in or create an account to open your workspace.
              </p>
            </div>
          );
        },
        Footer() {
          return (
            <div className="space-y-4 px-6 pb-8 pt-3 text-center sm:px-8">
              <p className="text-[11.5px] leading-relaxed text-muted">
                By continuing you agree to our{" "}
                <a
                  href="/terms"
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline"
                >
                  Terms of Use
                </a>{" "}
                and acknowledge our{" "}
                <a
                  href="/privacy"
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline"
                >
                  Privacy Policy
                </a>
                . Your role is chosen once after sign-up and cannot be changed.
              </p>
              <nav className="flex flex-wrap justify-center gap-x-5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                <Link to="/" className="transition hover:text-clay-dark">
                  ← Back to website
                </Link>
                <Link to="/cookies" className="transition hover:text-clay-dark">
                  Cookies
                </Link>
                <Link to="/contact" className="transition hover:text-clay-dark">
                  Help
                </Link>
              </nav>
            </div>
          );
        },
      }}
    >
      {({ signOut, user }) => <RoleGate user={user} signOut={signOut} />}
    </Authenticator>
  );
}
