"use client";
import { useState } from "react";
export function Playground({
  lang,
  initialSkill = "summarize",
}: {
  lang: string;
  initialSkill?: string;
}) {
  const [skill, setSkill] = useState(initialSkill),
    [text, setText] = useState(
      "تتيح الأدوات المفتوحة للباحثين والمطورين التعاون في بناء تقنيات تخدم اللغة العربية وتنوع لهجاتها.",
    ),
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
          setResult(JSON.stringify(await r.json(), null, 2));
        } catch {
          setResult("Connection failed");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        {lang === "ar" ? "اختر المهارة" : "Choose a skill"}
        <select value={skill} onChange={(e) => setSkill(e.target.value)}>
          <option value="summarize">تلخيص / Summarize</option>
          <option value="translate">ترجمة / Translate</option>
          <option value="ner">كيانات / Named entities</option>
          <option value="sentiment">مشاعر / Sentiment</option>
        </select>
      </label>
      <label>
        اتجاه الترجمة / Translation direction
        <select name="direction">
          <option value="ar-en">العربية → English</option>
          <option value="en-ar">English → العربية</option>
        </select>
      </label>
      <label>
        {lang === "ar" ? "النص" : "Text"}
        <textarea
          value={text}
          maxLength={12000}
          onChange={(e) => setText(e.target.value)}
          rows={7}
        />
      </label>
      <button disabled={busy}>
        {busy ? "…" : lang === "ar" ? "تشغيل المهارة" : "Run skill"}
      </button>
      <pre aria-live="polite">{result}</pre>
    </form>
  );
}
