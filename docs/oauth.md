# Google and Apple sign-in

Run `pnpm db:migrate` before deploying. Providers and buttons are enabled only when their complete configuration is present. Disabled sign-in and callback routes return 404 for both GET and POST.

Environment variable names (never put secret values in documentation):

- `AUTH_SECRET`, `AUTH_URL`, `DATABASE_URL`
- Google: `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`
- Apple: `AUTH_APPLE_ID`, and either `AUTH_APPLE_SECRET` or all of `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`

Set `AUTH_URL` to the production HTTPS origin. The signing-key option generates a cached ES256 client secret valid for one hour, refreshing before expiry. Escaped PEM newlines are supported. If supplying `AUTH_APPLE_SECRET`, rotate it before its Apple expiry.

## Provider consoles

In Google Cloud Console, configure the OAuth consent screen and create a Web application OAuth client. Add authorized JavaScript origin `https://dhad.opps.dev` and redirect URI:

`https://dhad.opps.dev/api/auth/callback/google`

In Apple Developer, enable Sign in with Apple on the primary App ID. Create/configure a Services ID (used as `AUTH_APPLE_ID`), associate the primary App ID, register domain `dhad.opps.dev`, and add return URL:

`https://dhad.opps.dev/api/auth/callback/apple`

Create a Sign in with Apple key, recording its key ID and team ID and securely storing the downloaded private key. Configure Apple's private email relay outbound email sources if sending mail to relay addresses. Apple requires a public HTTPS callback; localhost dummy credentials only exercise rendering, not live authorization.

## Security model

Google uses PKCE, state, and nonce. Apple uses its supported state and nonce checks and `response_mode=form_post`. On HTTPS, only the three Auth.js check cookies and the `callback-url` cookie use SameSite=None and Secure (so a sign-in started from `/en` returns to `/en`); session cookie defaults remain intact. The language cookie also survives Apple's cross-site callback. Pending confirmation tokens are random, HttpOnly cookies; only SHA-256 hashes of the token bound to the browser nonce (below) are stored, for ten minutes.

### Apple: PKCE is not required

Apple's Sign in with Apple documentation does not specify PKCE for the web flow, so Apple is configured with `checks: ["state", "nonce"]` and PKCE is deliberately **not** required. Its protections are all verified instead:

- **nonce**: Auth.js stores the nonce in its sealed, HttpOnly check cookie and the `signIn` callback rejects an id_token whose `nonce` claim does not equal it;
- **signature**: the id_token is verified against Apple's JWKS (`https://appleid.apple.com/auth/keys`) with `jose`, including `iss`, `aud` and `exp`, before any account lookup;
- **state**: Auth.js checks the state cookie on the `form_post` callback.

Google keeps PKCE in addition to state and nonce.

### Browser binding of pending links

Before redirecting to Google or Apple, `socialLogin` sets a random 64-hex `oauth-link-bind` cookie (HttpOnly, 15 minutes; SameSite=None and Secure on HTTPS so Apple's cross-site `form_post` callback carries it, Lax on plain HTTP). A pending link is only created when this cookie is present, and its stored hash is `sha256(token + "." + nonce)`. The confirmation provider reads the nonce from the browser's cookie, never from the form, so a link token copied or planted into another browser cannot be confirmed there, even with the right password. Both cookies are deleted after a successful confirmation. This mirrors the GitHub linking flow.

The installed Auth.js beta.30 calls oauth4webapi's `processAuthorizationCodeResponse` and `getValidatedIdTokenClaims`, checking issuer, audience, timestamps, and expected nonce. This installed path does **not** explicitly call oauth4webapi's application-level signature validator. Our provider fetch wrapper therefore also verifies the ID token's RS256 signature against the provider's HTTPS JWKS, issuer, audience, and expiry using `jose`, before Auth.js handles the claims. No decoded-but-unverified token reaches account resolution.

Existing identities resolve by provider and subject before considering email. New identities require a verified email claim; Google requires boolean true, Apple also accepts string "true". Apple names from the first authorization's `user` form field are captured by the built-in provider. Names are display data only. New accounts get a random unusable password hash and a username checked against users and organization slugs.

An email match never silently links an account. The existing account password must be confirmed via the internal Credentials provider, with the existing per-minute database rate limiter keyed by account. Token consumption and identity insertion occur in one transaction with row locking; wrong passwords, expired tokens, replays, disabled accounts, and conflicting identity ownership are rejected. Private relay addresses match only their exact email. Sessions store the database user ID and `currentUser()` prefers that ID, allowing provider email changes. GitHub retains its existing behavior.

## Verification and screenshots

Run `pnpm typecheck`, `DATABASE_URL=… pnpm test`, and `DATABASE_URL=… pnpm build` against a disposable database. OAuth unit and database tests cover configuration, claims, identity resolution, password confirmation, expiry, replay, relay email, and Apple secret signing. Real provider consent requires configured production credentials and remains a deployment smoke test.

With the app on port 3210, run `node scripts/oauth-screenshots.mjs before` on the original checkout and `node scripts/oauth-screenshots.mjs after` with both dummy provider configurations enabled. Images live in `docs/screenshots/oauth-2026-10-23/`; both phases cover login/register, Arabic/English, and desktop/mobile. The after phase also captures Arabic confirmation at both sizes.
