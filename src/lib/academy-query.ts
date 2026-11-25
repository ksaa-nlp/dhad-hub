import { db } from "@/db";
import { academies } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
export async function getAcademy(slug: string) {
  const [a] = await db
    .select()
    .from(academies)
    .where(eq(academies.slug, slug))
    .limit(1);
  if (!a) notFound();
  return a;
}
