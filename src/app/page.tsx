import { headers } from "next/headers";
import { redirect } from "next/navigation";
export default async function Root() {
  const h = await headers();
  redirect(
    h.get("accept-language")?.toLowerCase().startsWith("en") ? "/en" : "/ar",
  );
}
