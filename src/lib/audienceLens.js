import { useLocation } from "react-router-dom";

/**
 * Entry links for applications. `/?for=technologist` switches the site
 * into the Design Technologist view; any URL without `for=technologist`
 * renders the default view.
 *
 * The URL query string is the single source of truth (never storage):
 * visiting `/` always shows the default view, visiting `/?for=technologist`
 * always shows the technologist view, and in-site navigation preserves
 * `?for=technologist` via `withLensSearch`.
 */
const LENSES = ["technologist"];
const LEGACY_STORAGE_KEY = "phoebe-audience-lens";

// Clear any leftover sessionStorage value from an earlier dev build so
// opening `/` in an existing tab never stays stuck on a previous lens.
if (typeof window !== "undefined") {
  try {
    sessionStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function lensFromSearch(search = "") {
  const param = new URLSearchParams(search).get("for");
  return LENSES.includes(param) ? param : null;
}

export function getAudienceLens() {
  if (typeof window === "undefined") return null;
  return lensFromSearch(window.location.search);
}

export function useAudienceLens() {
  const { search } = useLocation();
  return lensFromSearch(search);
}

/**
 * Preserve `?for=<lens>` across internal route changes (`"/library"`,
 * `"/library#three-d"`, `"/emotion-garden"`). Leaves the URL untouched
 * when no lens is active in `currentSearch`.
 */
export function withLensSearch(
  targetUrl,
  currentSearch = typeof window !== "undefined" ? window.location.search : "",
) {
  const lens = lensFromSearch(currentSearch);
  if (!lens || typeof targetUrl !== "string") return targetUrl;
  const hashIndex = targetUrl.indexOf("#");
  const base = hashIndex === -1 ? targetUrl : targetUrl.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : targetUrl.slice(hashIndex);
  const [pathname, existingQuery = ""] = base.split("?");
  const params = new URLSearchParams(existingQuery);
  params.set("for", lens);
  return `${pathname}?${params.toString()}${hash}`;
}
