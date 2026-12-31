import { OAuthButtons } from "@/components/oauth-buttons";
import { oauthAvailability } from "@/lib/oauth-config";
import { dictionary } from "@/i18n";
import { githubLogin, login, register } from "@/app/actions";
import Link from "next/link";
import { Field, context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  const registration = section === "register";
  return (
    <div className="wrap page narrow">
      <h1>{registration ? dictionary(lang).ui41 : d.login}</h1>
      {!registration && p.reset === "1" && (
        <p className="notice" role="status">
          {d.resetDone}
        </p>
      )}
      <form className="panel stack" action={registration ? register : login}>
        <input type="hidden" name="lang" value={lang} />
        <input
          type="hidden"
          name="next"
          value={typeof p.next === "string" ? p.next : ""}
        />
        {registration && (
          <Field name="username" label={dictionary(lang).ui38} required />
        )}
        <Field
          name="email"
          label={dictionary(lang).ui39}
          type="email"
          required
        />
        <Field
          name="password"
          label={dictionary(lang).ui40}
          type="password"
          required
        />
        <button>{registration ? dictionary(lang).ui42 : d.login}</button>
        <Link href={`/${lang}/${registration ? "login" : "register"}`}>
          {registration ? d.login : dictionary(lang).ui41}
        </Link>
        {!registration && (
          <p>
            {d.forgotPassword}{" "}
            <Link href={`/${lang}/contact`}>{d.forgotPasswordHelp}</Link>
          </p>
        )}
      </form>
      <OAuthButtons
        lang={lang}
        next={typeof p.next === "string" ? p.next : ""}
      />
      {oauthAvailability().github && (
        <form action={githubLogin}>
          <input type="hidden" name="lang" value={lang} />
          <input
            type="hidden"
            name="next"
            value={typeof p.next === "string" ? p.next : ""}
          />
          <button>GitHub</button>
        </form>
      )}
    </div>
  );
}
