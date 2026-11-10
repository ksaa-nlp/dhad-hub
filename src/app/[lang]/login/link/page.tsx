import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { Field } from "@/components/pages/shared";
import { dictionary } from "@/i18n";
import { signIn } from "@/lib/auth";

export const dynamic = "force-dynamic";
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
      <h1>{d.githubLinkTitle}</h1>
      <form className="panel stack" action={confirm}>
        <p>{d.githubLinkDescription}</p>
        {error && <p role="alert">{d.githubLinkError}</p>}
        <Field name="password" label={d.ui40} type="password" required />
        <button>{d.githubLinkButton}</button>
      </form>
    </div>
  );
}
