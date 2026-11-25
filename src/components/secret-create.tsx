"use client";
import { dictionary } from "@/i18n";
import { useState } from "react";
import { createApiKey, generateInvite } from "@/app/actions";
export function SecretCreate({ invite = false, lang }: { invite?: boolean; lang: string }) {
  const [secret, setSecret] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <div className="panel stack">
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          setBusy(true);
          try {
            const result = await (invite ? generateInvite : createApiKey)(
              new FormData(e.currentTarget),
            );
            setSecret(result);
          } catch {
            setError(dictionary(lang).ui16);
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          {invite ? dictionary(lang).ui17 : dictionary(lang).ui18}
          <input name={invite ? "label" : "name"} required maxLength={120} />
        </label>
        <button disabled={busy}>
          {busy
            ? "…"
            : invite
              ? dictionary(lang).ui19
              : dictionary(lang).ui20}
        </button>
      </form>
      {secret && (
        <div className="notice">
          <p>{dictionary(lang).ui21}</p>
          <code dir="ltr" style={{ overflowWrap: "anywhere" }}>
            {secret}
          </code>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(secret)}
          >{dictionary(lang).ui22}</button>
        </div>
      )}
      <p role="status">{error}</p>
    </div>
  );
}
