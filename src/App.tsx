import { useEffect, type ReactNode } from "react";
import { usePath } from "./router";
import { SiteLayout } from "./site/SiteLayout";
import { CookieConsent } from "./components/CookieConsent";
import { PAGE_META, SITE } from "./site/config";
import { HomePage } from "./site/pages/HomePage";
import { HowItWorksPage } from "./site/pages/HowItWorksPage";
import { RolesPage } from "./site/pages/RolesPage";
import { AboutPage } from "./site/pages/AboutPage";
import { ContactPage } from "./site/pages/ContactPage";
import { PrivacyPage } from "./site/pages/PrivacyPage";
import { TermsPage } from "./site/pages/TermsPage";
import { CookiesPage } from "./site/pages/CookiesPage";
import { AccessibilityPage } from "./site/pages/AccessibilityPage";
import { NotFoundPage } from "./site/pages/NotFoundPage";
import { DemoApp } from "./demo/DemoApp";
import { RealApp } from "./site/RealApp";

const PUBLIC_PAGES: Record<string, () => ReactNode> = {
  "/": () => <HomePage />,
  "/how-it-works": () => <HowItWorksPage />,
  "/roles": () => <RolesPage />,
  "/about": () => <AboutPage />,
  "/contact": () => <ContactPage />,
  "/privacy": () => <PrivacyPage />,
  "/terms": () => <TermsPage />,
  "/cookies": () => <CookiesPage />,
  "/accessibility": () => <AccessibilityPage />,
};

const APP_PATHS = new Set(["/app", "/login", "/signin"]);

export default function App() {
  const path = usePath();
  const isApp = APP_PATHS.has(path);

  useEffect(() => {
    const metaKey = APP_PATHS.has(path) ? "/app" : path;
    const meta = PAGE_META[metaKey] ?? {
      title: "Page not found",
      description: SITE.description,
    };
    document.title =
      path === "/" ? `${SITE.name} — ${meta.title}` : `${meta.title} · ${SITE.name}`;

    let description = document.querySelector('meta[name="description"]');
    if (!description) {
      description = document.createElement("meta");
      description.setAttribute("name", "description");
      document.head.appendChild(description);
    }
    description.setAttribute("content", meta.description);
  }, [path]);

  let page: ReactNode;
  if (isApp) {
    page = __DEMO_MODE__ ? <DemoApp /> : <RealApp />;
  } else {
    const render = PUBLIC_PAGES[path];
    page = (
      <SiteLayout>
        {render ? render() : <NotFoundPage />}
      </SiteLayout>
    );
  }

  return (
    <>
      {page}
      <CookieConsent />
    </>
  );
}
