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
            <div className="px-6 pb-2 pt-7 text-center sm:px-8">
              <div className="flex justify-center">
                <BrandMark className="h-12 w-12" />
              </div>
              <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
                Live board
              </p>
              <h1 className="mt-1 text-2xl font-black tracking-tight text-stone-900">
                Welcome to Blanket Run
              </h1>
              <p className="mt-1.5 text-sm text-stone-500">
                Sign in or create an account to open your workspace.
              </p>
            </div>
          );
        },
        Footer() {
          return (
            <div className="space-y-3 px-6 pb-7 pt-2 text-center sm:px-8">
              <p className="text-[11px] leading-relaxed text-stone-500">
                By continuing you agree to our{" "}
                <a
                  href="/terms"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-teal-700 underline underline-offset-2"
                >
                  Terms of Use
                </a>{" "}
                and acknowledge our{" "}
                <a
                  href="/privacy"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-teal-700 underline underline-offset-2"
                >
                  Privacy Policy
                </a>
                . Your role is chosen once after sign-up and cannot be changed.
              </p>
              <nav className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] font-semibold text-stone-500">
                <Link to="/" className="hover:text-teal-700">
                  ← Back to website
                </Link>
                <Link to="/cookies" className="hover:text-teal-700">
                  Cookies
                </Link>
                <Link to="/contact" className="hover:text-teal-700">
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
