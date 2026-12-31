import type { Metadata } from "next";
import { resetPassword } from "@/app/actions";
import { dictionary } from "@/i18n";
import { resetTarget } from "@/lib/password-reset";

export const dynamic = "force-dynamic";
// The token is in the URL: keep it out of search engines and out of the
// Referer header sent to any other site.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const errors = {
  mismatch: "resetMismatch",
  password: "resetWeak",
} as const;

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string; token: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { lang: raw, token } = await params;
  const lang = raw === "en" ? "en" : "ar";
  const d = dictionary(lang);
  const error = (await searchParams).error;
  const target = await resetTarget(token);
  if (!target)
    return (
      <div className="wrap page narrow">
        <h1>{d.resetTitle}</h1>
        <p className="panel" role="alert">
          {d.resetExpired}
        </p>
      </div>
    );
  const message =
    error && error in errors ? d[errors[error as keyof typeof errors]] : null;
  return (
    <div className="wrap page narrow">
      <h1>{d.resetTitle}</h1>
      <form className="panel stack" action={resetPassword}>
        <input type="hidden" name="lang" value={lang} />
        <input type="hidden" name="token" value={token} />
        <p>{d.resetDescription.replace("{username}", target.username)}</p>
        {message && <p role="alert">{message}</p>}
        <label>
          {d.resetPassword}
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            required
          />
        </label>
        <label>
          {d.resetConfirm}
          <input
            name="confirm"
            type="password"
            autoComplete="new-password"
            minLength={12}
            required
          />
        </label>
        <button>{d.resetButton}</button>
      </form>
    </div>
  );
}
