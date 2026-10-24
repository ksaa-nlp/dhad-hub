import { afterEach, beforeEach, expect, it, vi } from "vitest";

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
import { socialLogin } from "../src/app/actions";

beforeEach(() => {
  mocks.set.mockReset();
  mocks.signIn.mockReset();
  vi.stubEnv("AUTH_GOOGLE_ID", "id");
  vi.stubEnv("AUTH_GOOGLE_SECRET", "secret");
});
afterEach(() => vi.unstubAllEnvs());
const login = () => {
  const form = new FormData();
  form.set("lang", "en");
  form.set("provider", "google");
  return socialLogin(form);
};
const nonces = () =>
  mocks.set.mock.calls.filter(([name]) => name === "oauth-link-bind");

it("sets a fresh HttpOnly pre-auth nonce before redirecting to Google/Apple", async () => {
  vi.stubEnv("AUTH_URL", "https://dhad.example");
  await login();
  await login();
  expect(nonces()).toHaveLength(2);
  for (const [, value, options] of nonces()) {
    expect(value).toMatch(/^[a-f0-9]{64}$/);
    // SameSite=None + Secure: Apple's form_post callback is a cross-site POST.
    expect(options).toEqual({
      httpOnly: true,
      sameSite: "none",
      maxAge: 900,
      path: "/",
      secure: true,
    });
  }
  expect(nonces()[0][1]).not.toBe(nonces()[1][1]);
  expect(mocks.set.mock.invocationCallOrder.at(-1)!).toBeLessThan(
    mocks.signIn.mock.invocationCallOrder.at(-1)!,
  );
  expect(mocks.signIn).toHaveBeenCalledWith("google", {
    redirectTo: "/en/settings",
  });
});
it("uses SameSite=Lax without Secure on plain HTTP", async () => {
  vi.stubEnv("AUTH_URL", "http://localhost:3000");
  await login();
  expect(nonces()[0][2]).toMatchObject({ sameSite: "lax", secure: false });
});
