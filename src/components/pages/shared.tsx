import { dictionary } from "@/i18n";
import { currentUser } from "@/lib/auth";
export type RouteProps = {
  params: Promise<{ lang: string; path?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export const Field = ({
  name,
  label,
  type = "text",
  required = false,
  value,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  value?: string;
}) => (
  <label>
    {label}
    <input
      dir={
        [
          "repo",
          "image",
          "branch",
          "port",
          "dockerfile",
          "invite",
          "url",
          "email",
          "username",
          "slug",
        ].includes(name)
          ? "ltr"
          : "auto"
      }
      name={name}
      type={type}
      required={required}
      defaultValue={value}
    />
  </label>
);
export async function context({ params, searchParams }: RouteProps) {
  const { lang, path = [] } = await params;
  const p = Object.fromEntries(
    Object.entries(await searchParams).map(([k, v]) => [
      k,
      Array.isArray(v) ? v[0] : v,
    ]),
  );
  return {
    lang,
    path,
    p,
    d: dictionary(lang),
    section: path[0] || "",
    u: await currentUser(),
  };
}
