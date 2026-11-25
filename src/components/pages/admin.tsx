import { Admin } from "@/components/admin";
import { notFound } from "next/navigation";
import { context, type RouteProps } from "./shared";
export default async function View(props: RouteProps) {
  const { lang, path, p, d, section, u } = await context(props);

  if (u?.role !== "admin") notFound();
  return <Admin lang={lang} tab={path[1] || "dashboard"} query={p} />;
}
