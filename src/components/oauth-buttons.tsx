import { socialLogin } from "@/app/actions";
import { oauthAvailability } from "@/lib/oauth-config";
export function OAuthButtons({
  lang,
  next = "",
}: {
  lang: string;
  next?: string;
}) {
  const available = oauthAvailability();
  return (
    <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
      {(["google", "apple"] as const)
        .filter((provider) => available[provider])
        .map((provider) => (
          <form action={socialLogin} key={provider}>
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="provider" value={provider} />
            <input type="hidden" name="next" value={next} />
            <button
              style={{
                width: "100%",
                minHeight: 44,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 12,
                background: provider === "google" ? "#fff" : "#000",
                color: provider === "google" ? "#1f1f1f" : "#fff",
                border:
                  provider === "google"
                    ? "1px solid #757575"
                    : "1px solid #000",
                borderRadius: 4,
                fontFamily: "Arial, sans-serif",
                fontWeight: 500,
              }}
            >
              {provider === "google" ? (
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 48 48"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 38.02 46.98 31.87 46.98 24.55Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.87 23.87 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                  />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  width="20"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M17.05 12.54c.03 3.1 2.72 4.13 2.75 4.14-.02.07-.43 1.48-1.42 2.94-.86 1.26-1.76 2.52-3.16 2.55-1.37.03-1.81-.82-3.38-.82-1.56 0-2.05.79-3.35.85-1.35.05-2.38-1.37-3.25-2.63-1.77-2.57-3.12-7.27-1.3-10.45.91-1.58 2.54-2.58 4.3-2.61 1.34-.03 2.61.91 3.43.91.82 0 2.36-1.13 3.98-.96.68.03 2.57.27 3.79 2.06-.1.06-2.26 1.32-2.24 4.02ZM14.48 4.74c.72-.87 1.2-2.07 1.07-3.27-1.04.04-2.29.69-3.04 1.56-.67.77-1.26 2-1.1 3.17 1.16.09 2.35-.59 3.07-1.46Z" />
                </svg>
              )}
              <span>
                {lang === "en" ? "Continue with " : "المتابعة بـ "}
                {provider === "google" ? "Google" : "Apple"}
              </span>
            </button>
          </form>
        ))}
    </div>
  );
}
