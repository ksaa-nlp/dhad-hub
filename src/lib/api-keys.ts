import { db, sql } from "../db";
import { apiKeys, users } from "../db/schema";
import { eq } from "drizzle-orm";
import { hashKey } from "./utils";
export async function authenticateKey(header: string | null) {
  if (!header?.startsWith("Bearer dhad_")) return null;
  const [r] = await db
    .select({ user: users, key: apiKeys })
    .from(apiKeys)
    .innerJoin(users, eq(users.id, apiKeys.userId))
    .where(eq(apiKeys.hash, hashKey(header.slice(7))));
  return r && !r.user.disabled ? r : null;
}
export async function rateLimit(id: string) {
  const limit = Number(process.env.RATE_LIMIT_PER_MINUTE) || 30;
  const minute = Math.floor(Date.now() / 60000);
  const expires = new Date((minute + 1) * 60000);
  const [row] =
    await sql`insert into rate_limits (id,count,expires_at) values (${id + ":" + minute},1,${expires.toISOString()})
    on conflict (id) do update set count=rate_limits.count+1
    returning count`;
  return {
    allowed: row.count <= limit,
    headers: {
      "X-RateLimit-Limit": String(limit),
      "X-RateLimit-Remaining": String(Math.max(0, limit - row.count)),
      "X-RateLimit-Reset": String(Math.floor(+expires / 1000)),
      "Retry-After": String(Math.ceil((+expires - Date.now()) / 1000)),
    },
  };
}
