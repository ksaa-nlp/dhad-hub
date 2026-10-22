import { githubLogin, login, register } from "@/app/actions";
import Link from "next/link";
import { Field, context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  const registration = section === "register";
  return (
    <div className="wrap page narrow">
      <h1>{registration ? "إنشاء حساب / Create account" : d.login}</h1>
      <form className="panel stack" action={registration ? register : login}>
        <input type="hidden" name="lang" value={lang} />
        {registration && (
          <Field name="username" label="اسم المستخدم / Username" required />
        )}
        <Field
          name="email"
          label="Email / البريد الإلكتروني"
          type="email"
          required
        />
        <Field
          name="password"
          label="كلمة المرور (12 حرفًا على الأقل للتسجيل) / Password"
          type="password"
          required
        />
        <button>{registration ? "إنشاء حساب / Register" : d.login}</button>
        <Link href={`/${lang}/${registration ? "login" : "register"}`}>
          {registration ? d.login : "إنشاء حساب / Create account"}
        </Link>
      </form>
      {process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET && (
        <form action={githubLogin}>
          <input type="hidden" name="lang" value={lang} />
          <button>GitHub</button>
        </form>
      )}
    </div>
  );
}
