"use client";
import { useState } from "react";
import { dictionary } from "@/i18n";
const examples: Record<string, string> = {
  summarize:
    "تتيح الأدوات المفتوحة للباحثين والمطورين التعاون في بناء تقنيات تخدم اللغة العربية وتنوع لهجاتها. وتساعد مشاركة البيانات والتوثيق على تحسين جودة هذه الأدوات وإتاحتها للجميع.",
  translate:
    "تساعد التقنيات المفتوحة على توسيع حضور اللغة العربية في العالم الرقمي.",
  ner: "زار أحمد مدينة الرياض للمشاركة في مؤتمر بجامعة الملك سعود.",
  sentiment: "أعجبتني سهولة استخدام هذه الأداة ودقتها في معالجة النص العربي.",
};
export function Playground({
  lang,
  initialSkill = "summarize",
  inline = false,
  configured = true,
}: {
  lang: string;
  initialSkill?: string;
  inline?: boolean;
  configured?: boolean;
}) {
  const d = dictionary(lang);
  const [skill, setSkill] = useState(initialSkill),
    [text, setText] = useState(examples[initialSkill]),
    [result, setResult] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <form
      className="panel stack"
      onSubmit={async (e) => {
        e.preventDefault();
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
          const data = await r.json();
          setResult(
            r.status === 503 ? d.disabled : JSON.stringify(data, null, 2),
          );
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
      {result && (
        <pre className="skill-result" aria-live="polite">
          {result}
        </pre>
      )}
    </form>
  );
}
