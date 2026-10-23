import { afterEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ set: vi.fn(), signIn: vi.fn() }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ set: mocks.set, get: vi.fn(), delete: vi.fn() }),
  headers: async () => new Headers(),
}));
vi.mock("../src/lib/auth", () => ({
  signIn: mocks.signIn,
  signOut: vi.fn(),
  currentUser: vi.fn(),
}));
import { githubLogin } from "../src/app/actions";

afterEach(() => vi.unstubAllEnvs());
it("sets a fresh HttpOnly pre-auth nonce before redirecting to GitHub", async () => {
  vi.stubEnv("AUTH_GITHUB_ID", "id");
  vi.stubEnv("AUTH_GITHUB_SECRET", "secret");
  vi.stubEnv("AUTH_URL", "https://dhad.example");
  const form = new FormData();
  form.set("lang", "en");
  await githubLogin(form);
  await githubLogin(form);
  const nonces = mocks.set.mock.calls.filter(
    ([name]) => name === "dhad-github-link-bind",
  );
  expect(nonces).toHaveLength(2);
  for (const [, value, options] of nonces) {
    expect(value).toMatch(/^[a-f0-9]{64}$/);
    expect(options).toEqual({
      httpOnly: true,
      sameSite: "lax",
      maxAge: 900,
      path: "/",
      secure: true,
    });
  }
  expect(nonces[0][1]).not.toBe(nonces[1][1]);
  // The nonce is set before the redirect to GitHub starts.
  expect(mocks.set.mock.invocationCallOrder.at(-1)!).toBeLessThan(
    mocks.signIn.mock.invocationCallOrder.at(-1)!,
  );
  expect(mocks.signIn).toHaveBeenCalledWith("github", {
    redirectTo: "/en/settings",
  });
});
