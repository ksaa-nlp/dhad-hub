"use client";
import { useState } from "react";
export function CodeCard({
  lang,
  title,
  note,
  samples,
}: {
  lang: string;
  title?: string;
  note?: string;
  samples?: Record<string, string>;
}) {
  const endpoint = "/api/v1/skills/summarize";
  const defaults: Record<string, string> = {
    curl: `curl -X POST '${endpoint}' \\\n  -H 'Authorization: Bearer dhad_YOUR_KEY' \\\n  -H 'Content-Type: application/json' \\\n  -d '{"text":"تخدم التقنيات المفتوحة اللغة العربية."}'`,
    JavaScript: `const response = await fetch('${endpoint}', {\n  method: 'POST',\n  headers: { Authorization: 'Bearer dhad_YOUR_KEY', 'Content-Type': 'application/json' },\n  body: JSON.stringify({ text: 'تخدم التقنيات المفتوحة اللغة العربية.' })\n});\nconsole.log(await response.json());`,
    Python: `import requests\nresponse = requests.post('https://YOUR_HOST${endpoint}',\n  headers={'Authorization': 'Bearer dhad_YOUR_KEY'},\n  json={'text': 'تخدم التقنيات المفتوحة اللغة العربية.'})\nprint(response.json())`,
  };
  const code = samples || defaults;
  const [tab, setTab] = useState(Object.keys(code)[0] || "curl"),
    [copied, setCopied] = useState(false);
  return (
    <section className="code-card">
      <div className="section-heading">
        <h2>
          {title ||
            (lang === "ar"
              ? "من التجربة إلى تطبيقك"
              : "From experiment to application")}
        </h2>
        <span>
          {note ||
            (samples ? (lang === "ar" ? "مثال" : "Example") : "API · v1")}
        </span>
      </div>
      <div className="tabs" role="tablist">
        {Object.keys(code).map((t) => (
          <button
            role="tab"
            aria-selected={tab === t}
            key={t}
            onClick={() => {
              setTab(t);
              setCopied(false);
            }}
          >
            {t}
          </button>
        ))}
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code[tab]);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? "✓" : lang === "ar" ? "نسخ" : "Copy"}
        </button>
      </div>
      <pre>{code[tab]}</pre>
    </section>
  );
}
