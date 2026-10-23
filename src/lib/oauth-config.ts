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
export function checkCookies(https: boolean) {
  if (!https) return {};
  return Object.fromEntries(
    ["pkceCodeVerifier", "state", "nonce"].map((key) => [
      key,
      {
        name: `__Secure-authjs.${key === "pkceCodeVerifier" ? "pkce.code_verifier" : key}`,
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
    algorithms: [provider === "apple" ? "RS256" : "RS256"],
  });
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
export function disabledOAuthPath(url: string) {
  const match = new URL(url).pathname.match(
    /^\/api\/auth\/(?:signin|callback)\/(google|apple)\/?$/,
  );
  return !!match && !providerEnabled(match[1] as SocialProvider);
}
