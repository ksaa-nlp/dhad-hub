import { beforeEach, expect, it, vi } from "vitest";
import type { NextAuthConfig } from "next-auth";
import type { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  configure: undefined as unknown as (request: NextRequest) => NextAuthConfig,
  begin: vi.fn(),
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
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: mocks.get,
    set: mocks.set,
    delete: mocks.remove,
  }),
  headers: async () => new Headers(),
}));
vi.mock("../src/lib/github-link", () => ({
  beginGithubLink: mocks.begin,
  confirmGithubLink: mocks.confirm,
  githubLinkCookie: "dhad-github-link",
}));
import "../src/lib/auth";

beforeEach(() => {
  vi.resetAllMocks();
});
const config = () =>
  mocks.configure({
    url: "https://example.invalid/api/auth/callback/github",
  } as NextRequest);
const attempt = () => ({
  user: { id: "github-profile", email: "profile@example.invalid" },
  account: {
    provider: "github",
    providerAccountId: "123",
    type: "oauth" as const,
    access_token: "oauth-token",
  },
});

it("redirects an email match to confirmation with a secure HttpOnly token, without assigning the local identity", async () => {
  mocks.begin.mockResolvedValue({ kind: "pending", token: "random-token" });
  mocks.get.mockReturnValue({ value: "en" });
  const params = attempt();
  expect(await config().callbacks!.signIn!(params)).toBe("/en/login/link");
  expect(params.user.id).toBe("github-profile");
  expect(mocks.set).toHaveBeenCalledWith("dhad-github-link", "random-token", {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    maxAge: 600,
    path: "/",
  });
  expect(mocks.begin).toHaveBeenCalledWith("123", "oauth-token", undefined);
});
it("assigns only the resolved local user identity for successful GitHub sign-in", async () => {
  mocks.begin.mockResolvedValue({
    kind: "signin",
    user: { id: "local-id", email: "local@example.invalid", username: "local" },
  });
  const params = attempt();
  expect(await config().callbacks!.signIn!(params)).toBe(true);
  expect(params.user).toEqual({
    id: "local-id",
    email: "local@example.invalid",
    name: "local",
  });
});
it("rejects GitHub when verification fails or the email API fails", async () => {
  mocks.begin.mockResolvedValue({ kind: "reject" });
  expect(await config().callbacks!.signIn!(attempt())).toBe(false);
  mocks.begin.mockRejectedValue(new Error("GitHub unavailable"));
  expect(await config().callbacks!.signIn!(attempt())).toBe(false);
});
it("the internal credentials provider reads the cookie and returns an identity only after confirmation", async () => {
  const provider = config().providers.find(
    (p) => typeof p !== "function" && p.options?.id === "github-link",
  ) as unknown as {
    options: {
      authorize: (credentials: {
        password: string;
        token?: string;
      }) => Promise<unknown>;
    };
  };
  mocks.get.mockReturnValue({ value: "cookie-token" });
  mocks.confirm.mockResolvedValue(null);
  expect(
    await provider.options.authorize({
      password: "wrong",
      token: "untrusted-form-token",
    }),
  ).toBeNull();
  expect(mocks.confirm).toHaveBeenCalledWith("cookie-token", "wrong");
  mocks.confirm.mockResolvedValue({
    id: "linked-user",
    email: "local@example.invalid",
    username: "local",
  });
  expect(await provider.options.authorize({ password: "correct" })).toEqual({
    id: "linked-user",
    email: "local@example.invalid",
    name: "local",
  });
  expect(mocks.remove).toHaveBeenCalledWith("dhad-github-link");
});
