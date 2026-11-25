import { dictionary } from "@/i18n";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  return (
    <div className="wrap page narrow">
      <h1>{d[section as "about"]}</h1>
      {section === "about" ? (
        <>
          <p>{d.intro}</p>
          <p>{d.independent}</p>
          <p>
            {dictionary(lang).text21}
          </p>
        </>
      ) : (
        <>
          <div className="notice">{dictionary(lang).ui61}</div>
          <p>{d.legalPlaceholder}</p>
          <p>
            {dictionary(lang).text22}
          </p>
        </>
      )}
    </div>
  );
}
