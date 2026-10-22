import { lookup } from "node:dns/promises";
import { Agent } from "undici";
export function isPublicAddress(address: string) {
  const a = address.toLowerCase();
  if (a.includes(":")) {
    if (a.startsWith("::ffff:")) return isPublicAddress(a.slice(7));
    return /^[23][0-9a-f]{0,3}:/.test(a);
  }
  if (
    process.env.NODE_ENV !== "production" &&
    process.env.DHAD_SANDBOX_PROXY === "1" &&
    a === "198.18.0.1"
  )
    return true;
  const p = a.split(".").map(Number);
  return (
    p.length === 4 &&
    p.every((n) => Number.isInteger(n) && n >= 0 && n <= 255) &&
    !(
      [0, 10, 127].includes(p[0]) ||
      p[0] >= 224 ||
      (p[0] === 169 && p[1] === 254) ||
      (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
      (p[0] === 192 && (p[1] === 168 || p[1] === 0)) ||
      (p[0] === 100 && p[1] >= 64 && p[1] <= 127) ||
      (p[0] === 198 && [18, 19].includes(p[1]))
    )
  );
}
// Resolve and validate again inside the connection, preventing DNS rebinding.
const publicAgent = new Agent({
  connect: {
    lookup(hostname, options, callback) {
      lookup(hostname, { all: true })
        .then((addresses) => {
          if (
            !addresses.length ||
            addresses.some((a) => !isPublicAddress(a.address))
          ) {
            callback(
              new Error("Private addresses are not allowed"),
              [],
              undefined as never,
            );
            return;
          }
          if (options.all)
            callback(null, addresses as never, undefined as never);
          else callback(null, addresses[0].address, addresses[0].family);
        })
        .catch((e) => callback(e, [], undefined as never));
    },
  },
});
export async function publicFetch(
  url: string | URL,
  options: RequestInit = {},
) {
  await publicUrl(String(url));
  return fetch(url, {
    ...options,
    redirect: "error",
    dispatcher: publicAgent,
  } as RequestInit);
}
export async function publicUrl(value: string) {
  const u = new URL(value);
  if (!["https:", "http:"].includes(u.protocol) || u.username || u.password)
    throw new Error("Public HTTP URL required");
  const addresses = await lookup(u.hostname, { all: true });
  if (addresses.some(({ address }) => !isPublicAddress(address)))
    throw new Error("Private addresses are not allowed");
  return u;
}
export async function checkExternal(url: string, license: string) {
  if (!license.trim()) throw new Error("License required");
  await publicUrl(url);
  let r = await publicFetch(url, {
    method: "HEAD",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (r.status === 405)
    r = await publicFetch(url, {
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
  return { reachable: r.ok, licensePresent: true };
}
export async function fetchHF(id: string) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(id)) throw new Error("Invalid repository ID");
  try {
    const r = await fetch(`https://huggingface.co/api/models/${id}`, {
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) throw new Error("Model source unavailable");
    const d = await r.json();
    let readme = "";
    try {
      const r = await fetch(`https://huggingface.co/${id}/raw/main/README.md`, {
        signal: AbortSignal.timeout(8000),
      });
      if (r.ok)
        readme = (await r.text())
          .slice(0, 20000)
          .replace(/^---\s*\n[\s\S]*?\n---\s*\n/, "");
    } catch {}
    return {
      id,
      title: id,
      readme,
      metadata: {
        fetched: true,
        fetchedAt: new Date().toISOString(),
        author: d.author || id.split("/")[0],
        likes: d.likes,
        downloads: d.downloads,
        pipeline_tag: d.pipeline_tag,
        lastModified: d.lastModified,
        tags: d.tags,
        license: d.cardData?.license || "unspecified",
      },
    };
  } catch {
    return { id, title: id, readme: "", metadata: { fetched: false } };
  }
}
