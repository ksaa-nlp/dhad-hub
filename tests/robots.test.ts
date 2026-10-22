import { it, expect, vi, afterEach } from "vitest";
vi.mock("node:dns/promises", () => ({
  lookup: vi.fn(async () => [{ address: "93.184.216.34", family: 4 }]),
}));
import { politeFetch } from "../src/worker/aggregator";
afterEach(() => vi.restoreAllMocks());
it("does not request a disallowed event page", async () => {
  const f = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(
      new Response("User-agent: DhadHubBot\nDisallow: /private"),
    );
  await expect(
    politeFetch("https://robots-test.example/private/events"),
  ).rejects.toThrow("Disallowed by robots.txt");
  expect(f).toHaveBeenCalledTimes(1);
  expect(String(f.mock.calls[0][0])).toBe(
    "https://robots-test.example/robots.txt",
  );
});
