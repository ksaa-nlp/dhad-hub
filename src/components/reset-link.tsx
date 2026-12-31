"use client";
import { useState } from "react";
import { generatePasswordReset } from "@/app/actions";
import { dictionary } from "@/i18n";

// Issues a one-time reset link for one user and shows it once to copy.
export function ResetLink({ userId, lang }: { userId: string; lang: string }) {
  const d = dictionary(lang);
  const [link, setLink] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <div className="stack">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          setBusy(true);
          try {
            setLink(await generatePasswordReset(new FormData(e.currentTarget)));
          } catch {
            setError(d.ui16);
          } finally {
            setBusy(false);
          }
        }}
      >
        <input type="hidden" name="id" value={userId} />
        <input type="hidden" name="lang" value={lang} />
        <button disabled={busy}>{busy ? "…" : d.resetLinkCreate}</button>
      </form>
      {link && (
        <div className="notice">
          <p>{d.resetLinkNote}</p>
          <code dir="ltr" style={{ overflowWrap: "anywhere" }}>
            {link}
          </code>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(link)}
          >
            {d.ui22}
          </button>
        </div>
      )}
      <p role="status">{error}</p>
    </div>
  );
}
