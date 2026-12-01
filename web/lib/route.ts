import type { Route } from "next";

// typedRoutes only checks literal hrefs; Next's docs cast built ones with `as Route`, which Oxlint's
// no-unsafe-type-assertion forbids. This guard narrows instead, and catches a relative path by mistake.
function isRoute(path: string): path is Route {
  return path.startsWith("/");
}

/** A built internal path as a typed route. */
export function route(path: string): Route {
  if (!isRoute(path)) throw new Error(`not an absolute path: ${path}`);
  return path;
}
