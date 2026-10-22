"use client";
import { useState } from "react";
export function HFPreview() {
  const [id, setId] = useState(""),
    [preview, setPreview] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <div className="stack">
      <label>
        Hugging Face ID (owner/model)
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
            setPreview("تعذر الجلب / Fetch failed");
          } finally {
            setBusy(false);
          }
        }}
      >
        معاينة البيانات / Preview metadata
      </button>
      <pre aria-live="polite">{preview}</pre>
    </div>
  );
}
