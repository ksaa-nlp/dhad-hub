"use client";
import { usePathname } from "next/navigation";
import { dictionary } from "@/i18n";
export default function ErrorPage({ reset }: { reset: () => void }) {
 const d = dictionary(usePathname().split("/")[1]);
 return <div className="wrap page"><h1>{d.requestFailed}</h1><p>{d.checkInput}</p><button onClick={reset}>{d.retry}</button></div>;
}
