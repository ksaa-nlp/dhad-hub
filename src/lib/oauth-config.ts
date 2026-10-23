import { createPrivateKey, sign } from "node:crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";
export type SocialProvider = "google" | "apple";
export function providerEnabled(
  provider: SocialProvider,
  env: Record<string, string | undefined> = process.env,
) {
  return provider === "google"
    ? Boolean(env.AUTH_GOOGLE_ID && env.AUTH_GOOGLE_SECRET)
    : Boolean(
        env.AUTH_APPLE_ID &&
        (env.AUTH_APPLE_SECRET ||
          (env.APPLE_TEAM_ID && env.APPLE_KEY_ID && env.APPLE_PRIVATE_KEY)),
      );
}
let cached: { key: string; value: string; expires: number } | undefined;
export function appleSecret(
  env: Record<string, string | undefined> = process.env,
  now = Math.floor(Date.now() / 1000),
) {
  if (env.AUTH_APPLE_SECRET) return env.AUTH_APPLE_SECRET;
  const key = [
    env.AUTH_APPLE_ID,
    env.APPLE_TEAM_ID,
    env.APPLE_KEY_ID,
    env.APPLE_PRIVATE_KEY,
  ].join("|");
  if (cached?.key === key && cached.expires > now + 60) return cached.value;
  const encode = (v: object) =>
    Buffer.from(JSON.stringify(v)).toString("base64url");
  const expires = now + 3600;
  const body = `${encode({ alg: "ES256", kid: env.APPLE_KEY_ID, typ: "JWT" })}.${encode({ iss: env.APPLE_TEAM_ID, sub: env.AUTH_APPLE_ID, aud: "https://appleid.apple.com", iat: now, exp: expires })}`;
  const signature = sign("sha256", Buffer.from(body), {
    key: createPrivateKey(env.APPLE_PRIVATE_KEY!.replace(/\\n/g, "\n")),
    dsaEncoding: "ieee-p1363",
  }).toString("base64url");
  cached = { key, value: `${body}.${signature}`, expires };
  return cached.value;
}
export const googleChecks = ["pkce", "state", "nonce"] as const;
export const appleChecks = ["state", "nonce"] as const;
const checkCookieNames = {
  pkceCodeVerifier: "pkce.code_verifier",
  state: "state",
  nonce: "nonce",
  // Apple answers with a cross-site form_post. A Lax callback-url cookie is not
  // sent with it, so Auth.js forgot redirectTo and /en sign-ins landed on /ar.
  callbackUrl: "callback-url",
} as const;
export function checkCookies(https: boolean) {
  if (!https) return {};
  return Object.fromEntries(
    Object.entries(checkCookieNames).map(([key, name]) => [
      key,
      {
        name: `__Secure-authjs.${name}`,
        options: {
          httpOnly: true,
          sameSite: "none" as const,
          path: "/",
          secure: true,
          maxAge: 900,
        },
      },
    ]),
  );
}
/** Name of the Auth.js nonce cookie (default or the HTTPS override above). */
export const nonceCookieName = (https: boolean) =>
  `${https ? "__Secure-" : ""}authjs.nonce`;
/**
 * Decrypts the Auth.js nonce cookie (a JWE sealed with AUTH_SECRET and salted
 * with the cookie name, as in @auth/core checks.nonce) to get the nonce that
 * was sent in this browser's authorization request.
 */
export async function expectedNonce(
  cookieValue: string | undefined,
  https: boolean,
  secret = process.env.AUTH_SECRET,
) {
  if (!cookieValue || !secret) return undefined;
  const { decode } = await import("next-auth/jwt");
  try {
    const parsed = await decode({
      token: cookieValue,
      secret,
      salt: nonceCookieName(https),
    });
    return typeof parsed?.value === "string" ? parsed.value : undefined;
  } catch {
    return undefined;
  }
}
const jwks = {
  google: createRemoteJWKSet(
    new URL("https://www.googleapis.com/oauth2/v3/certs"),
  ),
  apple: createRemoteJWKSet(new URL("https://appleid.apple.com/auth/keys")),
};
export async function verifyProviderToken(
  provider: SocialProvider,
  token: string,
) {
  return jwtVerify(token, jwks[provider], {
    issuer:
      provider === "apple"
        ? "https://appleid.apple.com"
        : ["https://accounts.google.com", "accounts.google.com"],
    audience:
      provider === "apple"
        ? process.env.AUTH_APPLE_ID
        : process.env.AUTH_GOOGLE_ID,
    algorithms: ["RS256"],
    requiredClaims: ["sub", "exp", "iat"],
  });
}
/**
 * Independent check of the id_token that Auth.js used for this sign-in:
 * signature against the provider JWKS (Apple: https://appleid.apple.com/auth/keys),
 * iss, aud, exp, and nonce equal to the one this browser sent. Throws on failure.
 */
export async function verifySignInToken(
  provider: SocialProvider,
  idToken: unknown,
  nonce: string | undefined,
  subject: unknown,
) {
  if (typeof idToken !== "string" || !idToken) throw new Error("No ID token");
  if (!nonce) throw new Error("No nonce");
  const { payload } = await verifyProviderToken(provider, idToken);
  if (payload.nonce !== nonce) throw new Error("Nonce mismatch");
  if (payload.sub !== subject) throw new Error("Subject mismatch");
  return payload;
}
export function verifiedFetch(provider: SocialProvider) {
  return async (input: RequestInfo | URL, init?: RequestInit) => {
    const response = await fetch(input, init);
    const url = new URL(input instanceof Request ? input.url : String(input));
    if (
      response.ok &&
      (url.pathname === "/token" || url.pathname === "/auth/token")
    ) {
      const body = await response.clone().json();
      if (typeof body.id_token !== "string")
        throw new Error("Missing ID token");
      await verifyProviderToken(provider, body.id_token);
    }
    // Apple has no userinfo endpoint; preserve the built-in provider discovery workaround.
    if (
      provider === "apple" &&
      url.pathname.endsWith("/.well-known/openid-configuration")
    ) {
      return Response.json({
        ...(await response.json()),
        userinfo_endpoint: "https://appleid.apple.com/fake_endpoint",
      });
    }
    return response;
  };
}
/** Booleans only: which sign-in methods are configured. Never ids or URLs. */
export function oauthAvailability(
  env: Record<string, string | undefined> = process.env,
) {
  return {
    google: providerEnabled("google", env),
    apple: providerEnabled("apple", env),
    github: Boolean(env.AUTH_GITHUB_ID && env.AUTH_GITHUB_SECRET),
  };
}
/**
 * Auth.js routes the app does not serve: signin/callback of a disabled
 * provider, and the built-in /providers listing (it exposes provider ids and
 * internal callback URLs; the UI uses oauthAvailability instead).
 */
export function blockedAuthPath(url: string) {
  return (
    /^\/api\/auth\/providers\/?$/.test(new URL(url).pathname) ||
    disabledOAuthPath(url)
  );
}
export function disabledOAuthPath(url: string) {
  const match = new URL(url).pathname.match(
    /^\/api\/auth\/(?:signin|callback)\/(google|apple)\/?$/,
  );
  return !!match && !providerEnabled(match[1] as SocialProvider);
}
