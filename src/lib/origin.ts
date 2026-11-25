import { site } from "@/lib/utils";

function originOf(url: string | undefined | null) {
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

// Origins this deployment is reachable at. `req.url` cannot be used on its own:
// behind a proxy the standalone server builds it from its bind address
// (HOSTNAME/PORT, e.g. https://0.0.0.0:3000), not the public host.
export function allowedOrigins(req: Request) {
  const origins = new Set<string>();
  for (const url of [req.url, site(), process.env.AUTH_URL]) {
    const o = originOf(url);
    if (o) origins.add(o);
  }
  const first = (v: string | null) => v?.split(",")[0].trim() || null;
  const host =
    first(req.headers.get("x-forwarded-host")) || req.headers.get("host");
  if (host) {
    const proto =
      first(req.headers.get("x-forwarded-proto")) ||
      new URL(req.url).protocol.replace(":", "");
    const o = originOf(`${proto}://${host}`);
    if (o) origins.add(o);
  }
  return origins;
}

// Browsers always send Origin on cross-site POSTs and cannot forge it or the
// Host header, so comparing them blocks cross-site use of the session cookie.
export function isSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  return !origin || allowedOrigins(req).has(origin);
}
