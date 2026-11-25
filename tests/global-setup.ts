import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

// Every Postgres-backed test file must see the full schema regardless of the
// order vitest runs files in, so migrate once before any file starts.
export default async function setup() {
  if (!process.env.DATABASE_URL) return;
  const client = postgres(process.env.DATABASE_URL, {
    max: 1,
    onnotice: () => {},
  });
  try {
    await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  } finally {
    await client.end();
  }
}
