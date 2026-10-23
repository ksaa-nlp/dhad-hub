import { afterAll, describe, expect, it, vi } from "vitest";
import { generateKeyPairSync, verify } from "node:crypto";
import {
  appleSecret,
  appleChecks,
  googleChecks,
  checkCookies,
  providerEnabled,
  disabledOAuthPath,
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
    ]);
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
