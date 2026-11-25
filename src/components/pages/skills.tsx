import { HeaderBand } from "@/components/design";
import { CodeCard } from "@/components/code-card";
import { dictionary } from "@/i18n";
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
    <div className="wrap page">
      <HeaderBand
        title={d.skills}
        subtitle={d.skillsSubtitle}
        image="duali"
        letter="أ"
      />
      <div className="skill-layout">
        {(path[1] ? [path[1]] : skillNames).map((skill) => {
          const index = skillNames.indexOf(
            skill as (typeof skillNames)[number],
          );
          return (
            <article className="skill-rich panel" key={skill}>
              <div className="skill-intro">
                <span className="skill-number">0{index + 1}</span>
                <span className="section-letter">
                  {["ل", "ت", "س", "م"][index]}
                </span>
                <h2>{d[skill as "summarize"]}</h2>
                <p>
                  {lang === "ar"
                    ? [
                        "اختصر النص مع الاحتفاظ بأفكاره الأساسية.",
                        "انقل المعنى بين العربية والإنجليزية.",
                        "اكتشف أسماء الأشخاص والأماكن والمؤسسات.",
                        "استكشف الانطباع الذي يحمله النص.",
                      ][index]
                    : [
                        "Keep the key ideas in a shorter text.",
                        "Move between Arabic and English.",
                        "Find people, places and organizations.",
                        "Explore the sentiment of a text.",
                      ][index]}
                </p>
              </div>
              <Playground
                lang={lang}
                initialSkill={skill}
                inline
                configured={
                  !!(process.env.HF_TOKEN || process.env.OPENAI_API_KEY)
                }
                signedIn={!!u}
                returnTo={`/${lang}/duali/${skill}`}
              />
            </article>
          );
        })}
      </div>
      <CodeCard lang={lang} />
      <Link href={`/${lang}/docs/api`}>{d.docs} ←</Link>
    </div>
  );
}
