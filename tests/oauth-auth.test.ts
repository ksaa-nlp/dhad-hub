import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { generateKeyPairSync } from "node:crypto";
import type { NextAuthConfig } from "next-auth";
import type { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  configure: undefined as unknown as (request: NextRequest) => NextAuthConfig,
  resolve: vi.fn(),
  confirm: vi.fn(),
  get: vi.fn(),
  set: vi.fn(),
  remove: vi.fn(),
}));
vi.mock("next-auth", () => ({
  default: (configure: typeof mocks.configure) => {
    mocks.configure = configure;
    return {};
  },
  customFetch: Symbol.for("auth.js.custom-fetch"),
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: mocks.get,
    set: mocks.set,
    delete: mocks.remove,
  }),
  headers: async () => new Headers(),
}));
vi.mock("../src/lib/oauth-identities", () => ({
  resolveSocialIdentity: mocks.resolve,
  confirmSocialLink: mocks.confirm,
  socialLinkCookie: "oauth-link",
  socialLinkBindingCookie: "oauth-link-bind",
  socialLinkTtlMs: 600000,
}));
vi.mock("../src/db", () => ({ db: {} }));
import { encode } from "next-auth/jwt";
import { SignJWT, exportJWK } from "jose";
import "../src/lib/auth";

const secret = "test-only-auth-secret-0123456789abcdef";
const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
});
const attacker = generateKeyPairSync("rsa", { modulusLength: 2048 });
const fetchMock = vi.fn();
beforeEach(async () => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  for (const [name, value] of Object.entries({
    AUTH_SECRET: secret,
    AUTH_URL: "https://dhad.example",
    AUTH_APPLE_ID: "com.example.dhad",
    AUTH_APPLE_SECRET: "apple-client-secret",
    AUTH_GOOGLE_ID: "google-client",
    AUTH_GOOGLE_SECRET: "google-secret",
  }))
    vi.stubEnv(name, value);
  const jwk = {
    ...(await exportJWK(publicKey)),
    kid: "apple-test",
    alg: "RS256",
    use: "sig",
  };
  fetchMock.mockImplementation(async () => Response.json({ keys: [jwk] }));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const config = () =>
  mocks.configure({
    url: "https://dhad.example/api/auth/callback/apple",
  } as NextRequest);
const nonceCookie = (nonce: string) =>
  encode({
    token: { value: nonce },
    secret,
    salt: "__Secure-authjs.nonce",
    maxAge: 900,
  });
function idToken({
  key = privateKey,
  issuer = "https://appleid.apple.com",
  audience = "com.example.dhad",
  expiry = "5m" as string | number,
  nonce = "browser-nonce",
  sub = "apple-sub",
} = {}) {
  return new SignJWT({ nonce, email: "a@example.com", email_verified: "true" })
    .setProtectedHeader({ alg: "RS256", kid: "apple-test" })
    .setIssuer(issuer)
    .setAudience(audience)
    .setSubject(sub)
    .setIssuedAt()
    .setExpirationTime(expiry)
    .sign(key);
}
async function appleSignIn(token: string, cookieNonce = "browser-nonce") {
  const sealed = await nonceCookie(cookieNonce);
  mocks.get.mockImplementation((name: string) =>
    name === "__Secure-authjs.nonce" ? { value: sealed } : undefined,
  );
  return config().callbacks!.signIn!({
    user: { id: "profile" },
    account: {
      provider: "apple",
      type: "oidc",
      providerAccountId: "apple-sub",
      id_token: token,
    },
    profile: { sub: "apple-sub", email: "a@example.com" },
  });
}
it("accepts an Apple id_token only after verifying it against Apple's JWKS", async () => {
  mocks.resolve.mockResolvedValue({
    user: { id: "u1", email: "a@example.com", username: "a" },
  });
  expect(await appleSignIn(await idToken())).toBe(true);
  expect(mocks.resolve).toHaveBeenCalledWith(
    "apple",
    { sub: "apple-sub", email: "a@example.com" },
    undefined,
  );
  expect(String(fetchMock.mock.calls[0][0])).toBe(
    "https://appleid.apple.com/auth/keys",
  );
});
it("rejects a badly signed Apple id_token", async () => {
  const forged = await idToken({ key: attacker.privateKey });
  expect(await appleSignIn(forged)).toBe(false);
  const parts = (await idToken()).split(".");
  parts[1] = Buffer.from(
    JSON.stringify({ sub: "apple-sub", nonce: "browser-nonce" }),
  ).toString("base64url");
  expect(await appleSignIn(parts.join("."))).toBe(false);
  expect(mocks.resolve).not.toHaveBeenCalled();
});
it("rejects wrong issuer, audience, expiry, nonce or subject, and a missing nonce cookie", async () => {
  for (const token of [
    await idToken({ issuer: "https://attacker.invalid" }),
    await idToken({ audience: "google-client" }),
    await idToken({ expiry: Math.floor(Date.now() / 1000) - 60 }),
    await idToken({ nonce: "other-nonce" }),
    await idToken({ sub: "someone-else" }),
  ])
    expect(await appleSignIn(token)).toBe(false);
  expect(await appleSignIn(await idToken(), "")).toBe(false);
  mocks.get.mockReturnValue(undefined);
  expect(
    await config().callbacks!.signIn!({
      user: { id: "profile" },
      account: {
        provider: "apple",
        type: "oidc",
        providerAccountId: "apple-sub",
      },
      profile: { sub: "apple-sub" },
    }),
  ).toBe(false);
  expect(mocks.resolve).not.toHaveBeenCalled();
});
it("rejects when the identity resolver rejects, without assigning an identity", async () => {
  mocks.resolve.mockResolvedValue(null);
  const user = { id: "profile" };
  const sealed = await nonceCookie("browser-nonce");
  mocks.get.mockReturnValue({ value: sealed });
  expect(
    await config().callbacks!.signIn!({
      user,
      account: {
        provider: "apple",
        type: "oidc",
        providerAccountId: "apple-sub",
        id_token: await idToken(),
      },
      profile: { sub: "apple-sub" },
    }),
  ).toBe(false);
  expect(user).toEqual({ id: "profile" });
  expect(mocks.set).not.toHaveBeenCalled();
});
it("sends a pending link to the confirmation page in an HttpOnly, short-lived cookie", async () => {
  mocks.resolve.mockResolvedValue({ pending: "t".repeat(43) });
  const sealed = await nonceCookie("browser-nonce");
  mocks.get.mockImplementation((name: string) =>
    name === "oauth-lang"
      ? { value: "en" }
      : name === "__Secure-authjs.nonce"
        ? { value: sealed }
        : name === "oauth-link-bind"
          ? { value: "n".repeat(64) }
          : undefined,
  );
  expect(
    await config().callbacks!.signIn!({
      user: { id: "profile" },
      account: {
        provider: "apple",
        type: "oidc",
        providerAccountId: "apple-sub",
        id_token: await idToken(),
      },
      profile: { sub: "apple-sub" },
    }),
  ).toBe("/en/login/link");
  // The pending link is bound to this browser's pre-auth nonce cookie.
  expect(mocks.resolve).toHaveBeenCalledWith(
    "apple",
    { sub: "apple-sub" },
    "n".repeat(64),
  );
  expect(mocks.set).toHaveBeenCalledWith("oauth-link", "t".repeat(43), {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 600,
  });
});
it("configures Apple with state and nonce checks and form_post, and Google with PKCE", () => {
  const providers = config().providers as unknown as {
    id: string;
    options?: { checks?: string[]; authorization?: unknown };
  }[];
  const apple = providers.find((p) => p.id === "apple")!;
  expect(apple.options?.checks).toEqual(["state", "nonce"]);
  expect(apple.options?.authorization).toEqual({
    params: { scope: "name email", response_mode: "form_post" },
  });
  expect(providers.find((p) => p.id === "google")!.options?.checks).toEqual([
    "pkce",
    "state",
    "nonce",
  ]);
});
it("verifies Google's token-endpoint response through [customFetch]", () => {
  const google = (
    config().providers as unknown as {
      id: string;
      options?: Record<symbol, unknown>;
    }[]
  ).find((p) => p.id === "google")!;
  expect(typeof google.options?.[Symbol.for("auth.js.custom-fetch")]).toBe(
    "function",
  );
});
it("deletes the link cookie only after a successful confirmation", async () => {
  const authorize = (
    config().providers as unknown as {
      id: string;
      options?: {
        id?: string;
        authorize?: (c: object) => Promise<unknown>;
      };
    }[]
  ).find((p) => p.options?.id === "oauth-link")!.options!.authorize!;
  mocks.get.mockImplementation((name: string) =>
    name === "oauth-link-bind" ? { value: "n".repeat(64) } : undefined,
  );
  mocks.confirm.mockResolvedValueOnce(null);
  expect(await authorize({ token: "t", password: "p" })).toBeNull();
  // Confirmation uses the binding cookie of this browser, never a form field.
  expect(mocks.confirm).toHaveBeenCalledWith("t", "n".repeat(64), "p");
  expect(mocks.remove).not.toHaveBeenCalled();
  mocks.confirm.mockResolvedValueOnce({
    id: "u1",
    email: "a@example.com",
    username: "a",
  });
  expect(await authorize({ token: "t", password: "p" })).toEqual({
    id: "u1",
    email: "a@example.com",
    name: "a",
  });
  expect(mocks.remove).toHaveBeenCalledWith("oauth-link");
  expect(mocks.remove).toHaveBeenCalledWith("oauth-link-bind");
  mocks.get.mockReset();
  mocks.confirm.mockResolvedValueOnce(null);
  await authorize({ token: "t", password: "p", binding: "n".repeat(64) });
  expect(mocks.confirm).toHaveBeenLastCalledWith("t", "", "p");
});
