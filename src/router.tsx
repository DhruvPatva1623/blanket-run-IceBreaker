import {
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type MouseEvent,
} from "react";

/**
 * Tiny client-side router for the public website + app entry.
 *
 * Blanket Run is a single-page Vite app. This keeps the official pages
 * (Home, How it works, Privacy, Terms, etc.) on real URLs without pulling in
 * a routing dependency. On Amplify Hosting, add a 200 rewrite of `/*` to
 * `/index.html` so deep links resolve on refresh.
 */

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function normalizePath(pathname: string): string {
  let path = pathname || "/";
  if (!path.startsWith("/")) path = `/${path}`;
  if (path.length > 1) path = path.replace(/\/+$/, "");
  return path || "/";
}

function getSnapshot(): string {
  return normalizePath(window.location.pathname);
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("popstate", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("popstate", callback);
  };
}

/** Current pathname, e.g. "/privacy". Re-renders on navigation. */
export function usePath(): string {
  return useSyncExternalStore(subscribe, getSnapshot, () => "/");
}

function isExternal(to: string): boolean {
  return /^(https?:|mailto:|tel:)/i.test(to);
}

function scrollToTarget(hash: string) {
  if (hash) {
    const id = decodeURIComponent(hash.replace(/^#/, ""));
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
  }
  window.scrollTo({ top: 0, behavior: "auto" });
}

export function navigate(to: string, options: { replace?: boolean } = {}) {
  if (isExternal(to)) {
    window.location.href = to;
    return;
  }
  if (to.startsWith("#")) {
    window.location.hash = to;
    scrollToTarget(to);
    return;
  }

  const url = new URL(to, window.location.origin);
  const next = normalizePath(url.pathname) + url.search + url.hash;
  const current = window.location.pathname + window.location.search + window.location.hash;
  if (next === current) {
    scrollToTarget(url.hash);
    return;
  }

  if (options.replace) window.history.replaceState({}, "", next);
  else window.history.pushState({}, "", next);
  emit();

  window.requestAnimationFrame(() => {
    // Defer slightly so the new page has rendered its anchors.
    window.setTimeout(() => scrollToTarget(url.hash), 0);
  });
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

/** Internal <a> that uses the History API; external links behave normally. */
export function Link({ to, onClick, children, ...rest }: LinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (rest.target === "_blank" || rest.download) return;
    if (isExternal(to) || to.startsWith("#")) return;
    event.preventDefault();
    navigate(to);
  }

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
