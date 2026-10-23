import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
vi.mock("../src/lib/auth", () => ({
  handlers: {
    GET: vi.fn(() => new Response("enabled")),
    POST: vi.fn(() => new Response("enabled")),
  },
}));
vi.mock("../src/app/actions", () => ({ socialLogin: async () => {} }));
import { GET, POST } from "../src/app/api/auth/[...nextauth]/route";
import { OAuthButtons } from "../src/components/oauth-buttons";
afterEach(() => vi.unstubAllEnvs());
it("renders no disabled buttons and returns 404 for GET and POST signin/callback requests", async () => {
  for (const name of [
    "AUTH_GOOGLE_ID",
    "AUTH_GOOGLE_SECRET",
    "AUTH_APPLE_ID",
    "AUTH_APPLE_SECRET",
    "APPLE_TEAM_ID",
    "APPLE_KEY_ID",
    "APPLE_PRIVATE_KEY",
  ])
    vi.stubEnv(name, "");
  const html = renderToStaticMarkup(<OAuthButtons lang="en" />);
  expect(html).not.toContain("<button");
  for (const provider of ["google", "apple"])
    for (const action of ["signin", "callback"])
      for (const handler of [GET, POST])
        expect(
          (
            await handler(
              new NextRequest(
                `https://dhad.opps.dev/api/auth/${action}/${provider}`,
              ),
            )
          ).status,
        ).toBe(404);
});
it("renders both localized labels when enabled", () => {
  for (const name of [
    "AUTH_GOOGLE_ID",
    "AUTH_GOOGLE_SECRET",
    "AUTH_APPLE_ID",
    "AUTH_APPLE_SECRET",
  ])
    vi.stubEnv(name, "dummy");
  for (const lang of ["ar", "en"]) {
    const html = renderToStaticMarkup(<OAuthButtons lang={lang} />);
    for (const provider of ["Google", "Apple"])
      expect(html).toContain(
        `${lang === "en" ? "Continue with " : "المتابعة بـ "}${provider}`,
      );
  }
});
