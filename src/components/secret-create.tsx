"use client";
import { useState } from "react";
import { createApiKey, generateInvite } from "@/app/actions";
export function SecretCreate({ invite = false }: { invite?: boolean }) {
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
            setError("تعذر الإنشاء / Could not create");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          {invite ? "وصف الدعوة / Invite label" : "اسم المفتاح / Key name"}
          <input name={invite ? "label" : "name"} required maxLength={120} />
        </label>
        <button disabled={busy}>
          {busy
            ? "…"
            : invite
              ? "إنشاء دعوة / Generate invite"
              : "إنشاء مفتاح / Create key"}
        </button>
      </form>
      {secret && (
        <div className="notice">
          <p>
            انسخ الآن. لن يُعرض مجددًا بعد مغادرة الصفحة. / Copy now. This
            secret will not be shown again.
          </p>
          <code dir="ltr" style={{ overflowWrap: "anywhere" }}>
            {secret}
          </code>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(secret)}
          >
            نسخ / Copy
          </button>
        </div>
      )}
      <p role="status">{error}</p>
    </div>
  );
}
