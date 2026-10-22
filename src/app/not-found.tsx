import { headers } from "next/headers";

export default async function NotFound() {
  const en = (await headers()).get("x-dhad-language") === "en";
  return (
    <main className="wrap page">
      <h1>404</h1>
      <p>{en ? "This page could not be found." : "هذه الصفحة غير موجودة."}</p>
      <a href={en ? "/en" : "/ar"}>{en ? "Home" : "الرئيسية"}</a>
    </main>
  );
}
