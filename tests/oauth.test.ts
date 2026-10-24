import { afterAll, describe, expect, it, vi } from "vitest";
import { generateKeyPairSync, verify } from "node:crypto";
import {
  appleSecret,
  appleChecks,
  googleChecks,
  checkCookies,
  providerEnabled,
  disabledOAuthPath,
  nonceCookieName,
} from "../src/lib/oauth-config";
import { socialClaims } from "../src/lib/oauth-identities";

describe("OAuth configuration and claims", () => {
  afterAll(() => vi.unstubAllEnvs());
  it("requires complete provider configuration and guards both disabled paths", () => {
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
    expect(providerEnabled("google")).toBe(false);
    expect(providerEnabled("apple")).toBe(false);
    for (const provider of ["google", "apple"])
      for (const action of ["signin", "callback"])
        expect(
          disabledOAuthPath(
            `https://dhad.opps.dev/api/auth/${action}/${provider}`,
          ),
        ).toBe(true);
    vi.stubEnv("AUTH_GOOGLE_ID", "dummy");
    expect(providerEnabled("google")).toBe(false);
    vi.stubEnv("AUTH_GOOGLE_SECRET", "dummy");
    expect(providerEnabled("google")).toBe(true);
    vi.stubEnv("AUTH_APPLE_ID", "dummy");
    vi.stubEnv("AUTH_APPLE_SECRET", "dummy");
    expect(providerEnabled("apple")).toBe(true);
  });
  it("enforces state/nonce and Google PKCE; only check cookies change on HTTPS", () => {
    expect(googleChecks).toEqual(["pkce", "state", "nonce"]);
    expect(appleChecks).toEqual(["state", "nonce"]);
    expect(checkCookies(false)).toEqual({});
    expect(Object.keys(checkCookies(true))).toEqual([
      "pkceCodeVerifier",
      "state",
      "nonce",
      "callbackUrl",
    ]);
    // Apple's form_post is cross-site: the callback-url cookie must be
    // SameSite=None or a sign-in started from /en returns to /ar.
    expect(checkCookies(true).callbackUrl.name).toBe(
      "__Secure-authjs.callback-url",
    );
    expect(checkCookies(true).nonce.name).toBe(nonceCookieName(true));
    expect(nonceCookieName(false)).toBe("authjs.nonce");
    for (const cookie of Object.values(checkCookies(true)))
      expect(cookie.options).toMatchObject({
        sameSite: "none",
        secure: true,
        httpOnly: true,
      });
  });
  it("trusts only exact verified values and captures Apple first-authorization name/relay", () => {
    expect(socialClaims("google", { email_verified: "true" }).verified).toBe(
      false,
    );
    expect(socialClaims("google", { email_verified: true }).verified).toBe(
      true,
    );
    expect(socialClaims("apple", { email_verified: "false" }).verified).toBe(
      false,
    );
    expect(
      socialClaims("apple", {
        sub: "s",
        email: "A@privaterelay.appleid.com",
        email_verified: "true",
        user: { name: { firstName: "A", lastName: "B" } },
      }),
    ).toMatchObject({
      subject: "s",
      verified: true,
      name: "A B",
      isPrivateRelay: true,
      email: "a@privaterelay.appleid.com",
    });
  });
  it("folds only ASCII letters in the provider email (no Unicode look-alike folding)", () => {
    expect(socialClaims("google", { email: "Kim@Example.COM" }).email).toBe(
      "kim@example.com",
    );
    // U+212A KELVIN SIGN would become "k" with String#toLowerCase.
    expect(
      socialClaims("google", { email: "\u212Aim@Example.COM" }).email,
    ).toBe("\u212Aim@example.com");
    // Turkish dotted capital I (U+0130) stays as-is; ASCII letters still fold.
    expect(
      socialClaims("apple", { email: "\u0130STANBUL@Example.com" }).email,
    ).toBe("\u0130stanbul@example.com");
  });
  it("mints a short-lived ES256 Apple secret with escaped PEM and refreshes on expiry", () => {
    const { privateKey, publicKey } = generateKeyPairSync("ec", {
      namedCurve: "P-256",
    });
    const env = {
      AUTH_APPLE_ID: "service",
      APPLE_TEAM_ID: "team",
      APPLE_KEY_ID: "key",
      APPLE_PRIVATE_KEY: privateKey
        .export({ type: "pkcs8", format: "pem" })
        .toString()
        .replace(/\n/g, "\\n"),
    };
    const token = appleSecret(env, 1000);
    const [header, claims, signature] = token.split(".");
    expect(
      JSON.parse(Buffer.from(header, "base64url").toString()),
    ).toMatchObject({ alg: "ES256", kid: "key" });
    expect(JSON.parse(Buffer.from(claims, "base64url").toString())).toEqual({
      iss: "team",
      sub: "service",
      aud: "https://appleid.apple.com",
      iat: 1000,
      exp: 4600,
    });
    expect(
      verify(
        "sha256",
        Buffer.from(`${header}.${claims}`),
        { key: publicKey, dsaEncoding: "ieee-p1363" },
        Buffer.from(signature, "base64url"),
      ),
    ).toBe(true);
    expect(appleSecret(env, 1001)).toBe(token);
    expect(appleSecret(env, 4601)).not.toBe(token);
  });
});

it("verifies provider ID-token signatures, issuer, audience and expiry against JWKS", async () => {
  const { SignJWT, exportJWK } = await import("jose");
  const { verifyProviderToken } = await import("../src/lib/oauth-config");
  const { privateKey, publicKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  const jwk = {
    ...(await exportJWK(publicKey)),
    kid: "oauth-test",
    alg: "RS256",
    use: "sig",
  };
  vi.stubEnv("AUTH_GOOGLE_ID", "test-client");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ keys: [jwk] })),
  );
  try {
    const make = (
      audience = "test-client",
      issuer = "https://accounts.google.com",
      expiry = "5m",
    ) =>
      new SignJWT({
        sub: "verified-sub",
        email: "test@example.com",
        email_verified: true,
        nonce: "expected-nonce",
      })
        .setProtectedHeader({ alg: "RS256", kid: "oauth-test" })
        .setIssuer(issuer)
        .setAudience(audience)
        .setIssuedAt()
        .setExpirationTime(expiry)
        .sign(privateKey);
    expect(
      (await verifyProviderToken("google", await make())).payload,
    ).toMatchObject({
      sub: "verified-sub",
      email_verified: true,
      nonce: "expected-nonce",
    });
    await expect(
      verifyProviderToken("google", await make("wrong-client")),
    ).rejects.toThrow();
    await expect(
      verifyProviderToken(
        "google",
        await make("test-client", "https://attacker.invalid"),
      ),
    ).rejects.toThrow();
    await expect(
      verifyProviderToken(
        "google",
        await make("test-client", "https://accounts.google.com", "-1s"),
      ),
    ).rejects.toThrow();
    const token = await make();
    const parts = token.split(".");
    parts[1] = Buffer.from(JSON.stringify({ sub: "forged" })).toString(
      "base64url",
    );
    await expect(
      verifyProviderToken("google", parts.join(".")),
    ).rejects.toThrow();
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});

it("verifiedFetch rejects a badly signed id_token in the Google token response", async () => {
  const { SignJWT, exportJWK } = await import("jose");
  vi.resetModules(); // fresh JWKS cache for this key
  const { verifiedFetch } = await import("../src/lib/oauth-config");
  const good = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const bad = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = {
    ...(await exportJWK(good.publicKey)),
    kid: "fetch-test",
    alg: "RS256",
  };
  vi.stubEnv("AUTH_GOOGLE_ID", "test-client");
  const sign = (key: typeof good.privateKey) =>
    new SignJWT({ nonce: "n" })
      .setProtectedHeader({ alg: "RS256", kid: "fetch-test" })
      .setIssuer("https://accounts.google.com")
      .setAudience("test-client")
      .setSubject("s")
      .setIssuedAt()
      .setExpirationTime("5m")
      .sign(key);
  let idToken = "";
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) =>
      String(input).includes("/certs")
        ? Response.json({ keys: [jwk] })
        : Response.json({ id_token: idToken, access_token: "a" }),
    ),
  );
  try {
    const fetch = verifiedFetch("google");
    idToken = await sign(good.privateKey);
    expect((await fetch("https://oauth2.googleapis.com/token")).status).toBe(
      200,
    );
    idToken = await sign(bad.privateKey);
    await expect(
      fetch("https://oauth2.googleapis.com/token"),
    ).rejects.toThrow();
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});
