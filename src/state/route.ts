// Minimal hash router: "#/" (demo view) and "#/upload/<token>" (standalone upload page).
import { useEffect, useState } from "react";

export type Route = { name: "demo" } | { name: "upload"; token: string };

export function parseRoute(hash: string): Route {
  const match = hash.match(/^#\/upload\/([\w-]+)/);
  return match ? { name: "upload", token: match[1] } : { name: "demo" };
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

/** Absolute link to the upload page for a token (works on GitHub Pages and locally). */
export function uploadUrl(token: string): string {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}#/upload/${token}`;
}
