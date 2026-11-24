import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LANGUAGE_COOKIE } from "@/lib/language";
// Arabic is the default for everyone. English is served only when the visitor
// chose it explicitly with the language switch (remembered in a cookie);
// the browser's Accept-Language is deliberately ignored.
export default async function Root() {
  const chosen = (await cookies()).get(LANGUAGE_COOKIE)?.value;
  redirect(chosen === "en" ? "/en" : "/ar");
}
