import { site } from "@/lib/utils";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  return (
    <div className="wrap page narrow">
      <h1>{d.docs}</h1>
      <p>
        أنشئ مفتاحًا من الإعدادات. / Create a key in settings. Limits:{" "}
        {process.env.RATE_LIMIT_PER_MINUTE || 30} requests/minute. Errors: 401
        authentication, 429 rate limit, 503 provider not configured.
      </p>
      <h2>curl</h2>
      <pre>{`curl -X POST '${site()}/api/v1/skills/summarize' \
  -H 'Authorization: Bearer dhad_YOUR_KEY' \
  -H 'Content-Type: application/json' \
  -d '{"text":"تعمل فرق البحث على تطوير نماذج للغة العربية."}'`}</pre>
      <h2>JavaScript</h2>
      <pre>{`const response = await fetch('${site()}/api/v1/skills/translate', {
  method: 'POST',
  headers: {Authorization: 'Bearer dhad_YOUR_KEY', 'Content-Type': 'application/json'},
  body: JSON.stringify({text: 'مرحبا بالعالم', direction: 'ar-en'})
});
console.log(await response.json());`}</pre>
      <h2>Python</h2>
      <pre>{`import requests
r = requests.post('${site()}/api/v1/skills/ner',
  headers={'Authorization': 'Bearer dhad_YOUR_KEY'},
  json={'text': 'تقع الرياض في المملكة العربية السعودية.'})
print(r.status_code, r.json())`}</pre>
      <p>
        Skills: summarize, translate (ar-en / en-ar), ner, sentiment. JSON:{" "}
        {`{ "output": ... }`}. Maximum input: 12000 characters. Responses vary
        by provider.
      </p>
    </div>
  );
}
