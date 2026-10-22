import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";
export const sql = postgres(
  process.env.DATABASE_URL || "postgres://localhost/dhad",
  { max: 5 },
);
export const db = drizzle(sql, { schema, casing: "snake_case" });
