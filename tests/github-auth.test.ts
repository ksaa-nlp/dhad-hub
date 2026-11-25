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
  auth: vi.fn(),
  where: vi.fn(),
}));
vi.mock("next-auth", () => ({
  default: (configure: typeof mocks.configure) => {
    mocks.configure = configure;
    return { auth: mocks.auth };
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
  githubLinkBindingCookie: "dhad-github-link-bind",
  githubLinkTtlMs: 600000,
}));
vi.mock("../src/db", () => ({
  db: {
    select: () => ({ from: () => ({ where: mocks.where }) }),
  },
}));
import { PgDialect } from "drizzle-orm/pg-core";
import { currentUser } from "../src/lib/auth";

const error = vi.spyOn(console, "error");
beforeEach(() => {
  vi.resetAllMocks();
  error.mockImplementation(() => {});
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
  mocks.begin.mockResolvedValue({
    kind: "pending",
    token: "random-token",
    binding: "random-binding",
  });
  mocks.get.mockImplementation((name: string) => ({
    value: name === "dhad-github-link-bind" ? "preauth-nonce" : "en",
  }));
  const params = attempt();
  expect(await config().callbacks!.signIn!(params)).toBe("/en/login/link");
  expect(params.user.id).toBe("github-profile");
  const options = {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    maxAge: 600,
    path: "/",
  };
  expect(mocks.set).toHaveBeenCalledTimes(2);
  expect(mocks.set).toHaveBeenCalledWith(
    "dhad-github-link",
    "random-token",
    options,
  );
  expect(mocks.set).toHaveBeenCalledWith(
    "dhad-github-link-bind",
    "random-binding",
    options,
  );
  expect(mocks.begin).toHaveBeenCalledWith(
    "123",
    "oauth-token",
    undefined,
    "preauth-nonce",
    "profile@example.invalid",
  );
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
  mocks.get.mockImplementation((name: string) => ({
    value:
      name === "dhad-github-link"
        ? "cookie-token"
        : name === "dhad-github-link-bind"
          ? "cookie-binding"
          : undefined,
  }));
  mocks.confirm.mockResolvedValue(null);
  expect(
    await provider.options.authorize({
      password: "wrong",
      token: "untrusted-form-token",
    }),
  ).toBeNull();
  expect(mocks.confirm).toHaveBeenCalledWith(
    "cookie-token",
    "cookie-binding",
    "wrong",
  );
  expect(mocks.remove).not.toHaveBeenCalled();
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
  expect(mocks.remove).toHaveBeenCalledWith("dhad-github-link-bind");
});
it("does not continue a rejected GitHub sign-in or assign any identity", async () => {
  mocks.begin.mockResolvedValue({ kind: "reject" });
  const params = attempt();
  expect(await config().callbacks!.signIn!(params)).toBe(false);
  expect(params.user).toEqual({
    id: "github-profile",
    email: "profile@example.invalid",
  });
  expect(mocks.set).not.toHaveBeenCalled();
  expect(error).not.toHaveBeenCalled();
});
it("treats unexpected GitHub verification failures as a logged reject", async () => {
  mocks.begin.mockRejectedValue(new TypeError("boom"));
  expect(await config().callbacks!.signIn!(attempt())).toBe(false);
  expect(error).toHaveBeenCalledWith("github sign-in failed:", "TypeError");
});
const rendered = () =>
  new PgDialect({ casing: "snake_case" }).sqlToQuery(
    mocks.where.mock.calls[0][0],
  );
it("resolves the current user by session id, never by the session email", async () => {
  mocks.auth.mockResolvedValue({
    user: { id: "local-id", email: "someone-else@example.invalid" },
  });
  mocks.where.mockResolvedValue([{ id: "local-id", disabled: false }]);
  expect(await currentUser()).toEqual({ id: "local-id", disabled: false });
  const query = rendered();
  expect(query.sql).toBe('"users"."id" = $1');
  expect(query.params).toEqual(["local-id"]);
});
it("returns no current user for disabled accounts or without a session", async () => {
  mocks.auth.mockResolvedValue({ user: { id: "local-id" } });
  mocks.where.mockResolvedValue([{ id: "local-id", disabled: true }]);
  expect(await currentUser()).toBeNull();
  mocks.auth.mockResolvedValue(null);
  expect(await currentUser()).toBeNull();
});
