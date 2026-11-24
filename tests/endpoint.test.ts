import { it, expect, vi, afterEach } from "vitest";
vi.mock("@/lib/auth", () => ({
  currentUser: vi.fn(async () => ({ id: "test" })),
}));
vi.mock("@/lib/api-keys", () => ({
  authenticateKey: vi.fn(async () => null),
  rateLimit: vi.fn(async () => ({ allowed: true, headers: {} })),
}));
import { POST } from "../src/app/api/v1/skills/[skill]/route";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
it("skills API returns 503 without keys", async () => {
  vi.stubEnv("HF_TOKEN", "");
  vi.stubEnv("OPENAI_API_KEY", "");
  const r = await POST(
    new Request("http://localhost/api", {
      method: "POST",
      body: JSON.stringify({ text: "نص" }),
    }),
    { params: Promise.resolve({ skill: "summarize" }) },
  );
  expect(r.status).toBe(503);
  expect((await r.json()).error).toContain("غير مفعّلة");
});
it("skills API returns output with mocked provider fetch", async () => {
  vi.stubEnv("SKILLS_PROVIDER", "hf");
  vi.stubEnv("HF_TOKEN", "mock-test");
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json([{ summary_text: "ملخص" }]),
  );
  const r = await POST(
    new Request("http://localhost/api", {
      method: "POST",
      body: JSON.stringify({ text: "نص" }),
    }),
    { params: Promise.resolve({ skill: "summarize" }) },
  );
  expect(r.status).toBe(200);
  expect((await r.json()).output).toEqual([{ summary_text: "ملخص" }]);
});

it("returns 429 with rate headers before calling a provider", async () => {
  const { rateLimit } = await import("@/lib/api-keys");
  vi.mocked(rateLimit).mockResolvedValueOnce({
    allowed: false,
    headers: {
      "Retry-After": "10",
      "X-RateLimit-Remaining": "0",
      "X-RateLimit-Limit": "30",
      "X-RateLimit-Reset": "1",
    },
  });
  const r = await POST(
    new Request("http://localhost/api", {
      method: "POST",
      body: JSON.stringify({ text: "نص" }),
    }),
    { params: Promise.resolve({ skill: "summarize" }) },
  );
  expect(r.status).toBe(429);
  expect(r.headers.get("retry-after")).toBe("10");
});
it("rejects invalid JSON as a client error", async () => {
  const r = await POST(
    new Request("http://localhost/api", { method: "POST", body: "broken" }),
    { params: Promise.resolve({ skill: "summarize" }) },
  );
  expect(r.status).toBe(400);
});
const originReq = (url: string, headers: Record<string, string>) =>
  POST(
    new Request(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify({ text: "نص" }),
    }),
    { params: Promise.resolve({ skill: "summarize" }) },
  );
it("skills API accepts the public origin behind a proxy (standalone bind URL)", async () => {
  vi.stubEnv("HF_TOKEN", "");
  vi.stubEnv("OPENAI_API_KEY", "");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
  vi.stubEnv("AUTH_URL", "");
  const r = await originReq("https://0.0.0.0:3000/api/v1/skills/summarize", {
    host: "dhad.example",
    "x-forwarded-host": "dhad.example",
    "x-forwarded-proto": "https",
    origin: "https://dhad.example",
  });
  expect(r.status).toBe(503);
});
it("skills API accepts the configured site URL origin", async () => {
  vi.stubEnv("HF_TOKEN", "");
  vi.stubEnv("OPENAI_API_KEY", "");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://dhad.example");
  const r = await originReq("http://0.0.0.0:3000/api/v1/skills/summarize", {
    host: "0.0.0.0:3000",
    origin: "https://dhad.example",
  });
  expect(r.status).toBe(503);
});
it("skills API still rejects cross-site origins", async () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://dhad.example");
  const r = await originReq("https://0.0.0.0:3000/api/v1/skills/summarize", {
    host: "dhad.example",
    "x-forwarded-host": "dhad.example",
    "x-forwarded-proto": "https",
    origin: "https://evil.example",
  });
  expect(r.status).toBe(403);
  expect((await r.json()).error).toBe("Origin not allowed");
});
