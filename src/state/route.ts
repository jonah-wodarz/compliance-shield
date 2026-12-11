// Minimal hash router: "#/basic" and "#/pro" (demo view per plan, D-5) and "#/upload/<token>" (standalone upload page).
import { useEffect, useState } from "react";
import type { Plan } from "../domain/plans";

export type Route = { name: "demo"; plan: Plan } | { name: "upload"; token: string };

export function parseRoute(hash: string): Route {
  const upload = hash.match(/^#\/upload\/([\w-]+)/);
  if (upload) return { name: "upload", token: upload[1] };
  return { name: "demo", plan: hash.startsWith("#/pro") ? "pro" : "basic" };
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

export function planHash(plan: Plan): string {
  return `#/${plan}`;
}

/** Absolute link to the upload page for a token (works on GitHub Pages and locally). */
export function uploadUrl(token: string): string {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}#/upload/${token}`;
}
