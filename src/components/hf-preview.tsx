"use client";
import { dictionary } from "@/i18n";
import { useState } from "react";
export function HFPreview({ lang }: { lang: string }) {
  const [id, setId] = useState(""),
    [preview, setPreview] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <div className="stack">
      <label>
        {dictionary(lang).repositoryId}
        <input
          name="hfId"
          required
          value={id}
          onChange={(e) => setId(e.target.value)}
        />
      </label>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            const r = await fetch(`/api/hf?id=${encodeURIComponent(id)}`);
            const d = await r.json();
            setPreview(JSON.stringify(d.metadata || d, null, 2));
          } catch {
            setPreview(dictionary(lang).ui23);
          } finally {
            setBusy(false);
          }
        }}
      >{dictionary(lang).ui24}</button>
      <pre aria-live="polite">{preview}</pre>
    </div>
  );
}
