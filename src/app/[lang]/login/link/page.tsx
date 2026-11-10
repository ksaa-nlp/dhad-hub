import { AuthError } from "next-auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { confirmOAuthLink } from "@/app/actions";
import { Field } from "@/components/pages/shared";
import { dictionary } from "@/i18n";
import { signIn } from "@/lib/auth";

export const dynamic = "force-dynamic";
// One confirmation page for both pending flows: Google/Apple (oauth-link
// cookie, confirmed by the "oauth-link" provider) and GitHub (link + binding
// cookies, confirmed by the "github-link" provider).
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const lang = (await params).lang === "en" ? "en" : "ar";
  const d = dictionary(lang);
  const error = (await searchParams).error;
  const social = Boolean((await cookies()).get("oauth-link")?.value);
  async function confirm(form: FormData) {
    "use server";
    try {
      await signIn("github-link", {
        password: String(form.get("password") || ""),
        redirectTo: `/${lang}/settings`,
      });
    } catch (error) {
      if (!(error instanceof AuthError)) throw error;
      redirect(`/${lang}/login/link?error=1`);
    }
  }
  return (
    <div className="wrap page narrow">
      <h1>{social ? d.oauthLinkTitle : d.githubLinkTitle}</h1>
      <form
        className="panel stack"
        action={social ? confirmOAuthLink : confirm}
      >
        {social && <input type="hidden" name="lang" value={lang} />}
        <p>{social ? d.oauthLinkDescription : d.githubLinkDescription}</p>
        {error && (
          <p role="alert">{social ? d.oauthLinkError : d.githubLinkError}</p>
        )}
        <Field name="password" label={d.ui40} type="password" required />
        <button>{social ? d.oauthLinkButton : d.githubLinkButton}</button>
      </form>
    </div>
  );
}
