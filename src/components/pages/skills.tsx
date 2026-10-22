import { Playground } from "@/components/playground";
import { skillNames } from "@/lib/skills";
import Link from "next/link";
import { notFound } from "next/navigation";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  if (path[1] && !skillNames.includes(path[1] as (typeof skillNames)[number]))
    notFound();
  return (
    <div className="wrap page narrow">
      <h1>{d.skills}</h1>
      <p className="muted">
        {lang === "ar"
          ? "قدرات لغوية، من دون كتابة كود. سجّل الدخول للتجربة."
          : "Language capabilities, without code. Sign in to try."}
      </p>
      {!process.env.HF_TOKEN && !process.env.OPENAI_API_KEY && (
        <p className="notice">{d.disabled}</p>
      )}
      <Playground lang={lang} initialSkill={path[1]} />
      <Link href={`/${lang}/docs/api`}>{d.docs} ←</Link>
    </div>
  );
}
