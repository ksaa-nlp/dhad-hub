import { it, expect, vi, afterEach } from "vitest";
vi.mock("node:dns/promises", () => ({
  lookup: vi.fn(async () => [{ address: "93.184.216.34", family: 4 }]),
}));
import { checkExternal, fetchHF, isPublicAddress } from "../src/lib/network";
afterEach(() => vi.restoreAllMocks());
it("checks external URL and license using mocked fetch", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(null, { status: 200 }),
  );
  expect(await checkExternal("https://example.org", "MIT")).toEqual({
    reachable: true,
    licensePresent: true,
  });
  await expect(checkExternal("https://example.org", "")).rejects.toThrow(
    "License required",
  );
});
it("does not fabricate HF metrics offline", async () => {
  vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
  const h = await fetchHF("owner/model");
  expect(h.metadata).toEqual({ fetched: false });
  expect(h.title).toBe("owner/model");
});
it("strips front matter and retrieves real-shaped metadata", async () => {
  vi.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      Response.json({
        likes: 7,
        downloads: 15,
        pipeline_tag: "translation",
        cardData: { license: "mit" },
      }),
    )
    .mockResolvedValueOnce(new Response("---\nlicense: mit\n---\n# Model"));
  const h = await fetchHF("owner/model");
  expect(h.readme).toBe("# Model");
  expect(h.metadata).toMatchObject({ fetched: true, likes: 7, license: "mit" });
});

it("blocks private and reserved addresses even in production with sandbox flag", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("DHAD_SANDBOX_PROXY", "1");
  for (const a of [
    "127.0.0.1",
    "10.2.3.4",
    "198.18.0.1",
    "169.254.169.254",
    "::1",
    "::ffff:127.0.0.1",
    "fc00::1",
  ])
    expect(isPublicAddress(a)).toBe(false);
  expect(isPublicAddress("93.184.216.34")).toBe(true);
  expect(isPublicAddress("2606:4700::1111")).toBe(true);
  vi.unstubAllEnvs();
});
