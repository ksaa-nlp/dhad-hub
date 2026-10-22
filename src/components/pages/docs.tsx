import { site } from "@/lib/utils";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  return (
    <div className="wrap page narrow">
      <h1>{d.docs}</h1>
      <p>{d.apiIntro} {process.env.RATE_LIMIT_PER_MINUTE || 30}. {d.apiErrors}</p>
      <h2 translate="no">curl</h2>
      <pre>{`curl -X POST '${site()}/api/v1/skills/summarize' \
  -H 'Authorization: Bearer dhad_YOUR_KEY' \
  -H 'Content-Type: application/json' \
  -d '{"text":"تعمل فرق البحث على تطوير نماذج للغة العربية."}'`}</pre>
      <h2>{lang === "ar" ? "جافاسكربت" : "JavaScript"}</h2>
      <pre>{`const response = await fetch('${site()}/api/v1/skills/translate', {
  method: 'POST',
  headers: {Authorization: 'Bearer dhad_YOUR_KEY', 'Content-Type': 'application/json'},
  body: JSON.stringify({text: 'مرحبا بالعالم', direction: 'ar-en'})
});
console.log(await response.json());`}</pre>
      <h2>{lang === "ar" ? "بايثون" : "Python"}</h2>
      <pre>{`import requests
r = requests.post('${site()}/api/v1/skills/ner',
  headers={'Authorization': 'Bearer dhad_YOUR_KEY'},
  json={'text': 'تقع الرياض في المملكة العربية السعودية.'})
print(r.status_code, r.json())`}</pre>
      <p>{d.apiSkills}</p>
    </div>
  );
}
