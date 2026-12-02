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

/** A `next` value from a URL as a same-site path to return to, or undefined. Rejects anything that could leave the
 * site ("//host", "/\host", a full URL) or loop back into sign-in. */
export function safeNext(value: string | null): Route | undefined {
  if (value === null || value.length > 512 || !isRoute(value)) return undefined;
  if (value.startsWith("//") || value.startsWith("/\\") || /\p{Cc}/u.test(value)) {
    return undefined;
  }
  if (/^\/sign-(in|up)(?:[/?#]|$)/u.test(value)) return undefined;
  return value;
}
