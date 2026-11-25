"use client";
import { useState } from "react";
import Link from "next/link";
import { dictionary } from "@/i18n";
const examples: Record<string, string> = {
  summarize:
    "تتيح الأدوات المفتوحة للباحثين والمطورين التعاون في بناء تقنيات تخدم اللغة العربية وتنوع لهجاتها. وتساعد مشاركة البيانات والتوثيق على تحسين جودة هذه الأدوات وإتاحتها للجميع.",
  translate:
    "تساعد التقنيات المفتوحة على توسيع حضور اللغة العربية في العالم الرقمي.",
  ner: "زار أحمد مدينة الرياض للمشاركة في مؤتمر بجامعة الملك سعود.",
  sentiment: "أعجبتني سهولة استخدام هذه الأداة ودقتها في معالجة النص العربي.",
};
function messageForSkillError(
  status: number,
  data: unknown,
  d: ReturnType<typeof dictionary>,
) {
  const code =
    data && typeof data === "object" && "error" in data
      ? String((data as { error?: unknown }).error || "")
      : "";
  if (status === 401 || /unauthorized/i.test(code)) return "auth";
  if (status === 429 || /rate limit/i.test(code)) return d.rateLimited;
  if (status === 503 || /not configured|غير مفعّلة/i.test(code))
    return d.disabled;
  if (status === 400 && /text required|12000/i.test(code))
    return d.skillTextRequired;
  return d.skillServerError;
}
function formatSkillOutput(data: unknown) {
  if (data && typeof data === "object" && "output" in data) {
    const output = (data as { output?: unknown }).output;
    return typeof output === "string"
      ? output
      : JSON.stringify(output, null, 2);
  }
  return "";
}
export function Playground({
  lang,
  initialSkill = "summarize",
  inline = false,
  configured = true,
  signedIn = false,
  returnTo,
}: {
  lang: string;
  initialSkill?: string;
  inline?: boolean;
  configured?: boolean;
  signedIn?: boolean;
  returnTo?: string;
}) {
  const d = dictionary(lang);
  const [skill, setSkill] = useState(initialSkill),
    [text, setText] = useState(examples[initialSkill]),
    [result, setResult] = useState(""),
    [needsAuth, setNeedsAuth] = useState(false),
    [busy, setBusy] = useState(false);
  const loginHref = `/${lang}/login?next=${encodeURIComponent(returnTo || `/${lang}/duali/${skill}`)}`;
  return (
    <form
      className="panel stack"
      onSubmit={async (e) => {
        e.preventDefault();
        setResult("");
        if (!signedIn) {
          setNeedsAuth(true);
          return;
        }
        setNeedsAuth(false);
        setBusy(true);
        try {
          const r = await fetch(`/api/v1/skills/${skill}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text,
              direction: new FormData(e.currentTarget).get("direction"),
            }),
          });
          let data: unknown = null;
          try {
            data = await r.json();
          } catch {
            data = null;
          }
          if (!r.ok) {
            const message = messageForSkillError(r.status, data, d);
            if (message === "auth") {
              setNeedsAuth(true);
              setResult("");
            } else {
              setResult(message);
            }
            return;
          }
          const output = formatSkillOutput(data);
          setResult(output || d.skillServerError);
        } catch {
          setResult(d.connectionFailed);
        } finally {
          setBusy(false);
        }
      }}
    >
      {!inline && (
        <div className="skill-tabs" role="tablist" aria-label={d.skills}>
          {(["summarize", "translate", "ner", "sentiment"] as const).map(
            (s) => (
              <button
                role="tab"
                aria-selected={s === skill}
                type="button"
                key={s}
                onClick={() => {
                  setSkill(s);
                  setText(examples[s]);
                  setResult("");
                  setNeedsAuth(false);
                }}
              >
                {d[s]}
              </button>
            ),
          )}
        </div>
      )}
      {!configured && <p className="notice skill-unconfigured">{d.disabled}</p>}
      <div className="chips">
        <button
          className="chip example-chip"
          type="button"
          onClick={() => {
            setText(examples[skill]);
            setResult("");
            setNeedsAuth(false);
          }}
        >
          {lang === "ar" ? "مثال عربي" : "Arabic example"} ↺
        </button>
      </div>
      {skill === "translate" && (
        <label>
          {d.translationDirection}
          <select name="direction">
            <option value="ar-en">{d.arEn}</option>
            <option value="en-ar">{d.enAr}</option>
          </select>
        </label>
      )}
      <label>
        {d.text}
        <textarea
          dir="auto"
          value={text}
          maxLength={12000}
          onChange={(e) => setText(e.target.value)}
          rows={inline ? 4 : 7}
        />
      </label>
      <button disabled={busy}>{busy ? "…" : d.runSkill}</button>
      {busy && <div className="skeleton" />}
      {needsAuth && (
        <div className="notice skill-signin" role="status">
          <p>{d.skillSignIn}</p>
          <Link className="button" href={loginHref}>
            {d.login}
          </Link>
        </div>
      )}
      {result && (
        <pre className="skill-result" aria-live="polite">
          {result}
        </pre>
      )}
    </form>
  );
}
