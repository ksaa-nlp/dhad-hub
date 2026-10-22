import { describe, it, expect } from "vitest";
import postgres from "postgres";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
const enabled = Boolean(process.env.DATABASE_URL);
describe.skipIf(!enabled)("typed migration", () => {
  for (const legacy of [false, true])
    it(
      legacy
        ? "preserves legacy rows and relationships"
        : "migrates a fresh database",
      async () => {
        const admin = postgres(process.env.DATABASE_URL!, { max: 1 });
        const name = "dhad_migration_" + randomUUID().replaceAll("-", "");
        const url = new URL(process.env.DATABASE_URL!);
        url.pathname = "/" + name;
        let client: ReturnType<typeof postgres> | undefined;
        try {
          await admin.unsafe(`CREATE DATABASE ${name}`);
          client = postgres(url.toString(), { max: 1 });
          if (legacy) {
            const journal = JSON.parse(
              await readFile("drizzle/meta/_journal.json", "utf8"),
            );
            for (const entry of journal.entries.slice(0, 4)) {
              const text = await readFile(`drizzle/${entry.tag}.sql`, "utf8");
              for (const statement of text.split("--> statement-breakpoint"))
                await client.unsafe(statement);
            }
            await client`insert into users(id,email,username,password) values('u','migration@example.invalid','migration-user','unused')`;
            await client`insert into items(id,owner,slug,title,description,category,url,license,search) values('d','migration-user','migration-item','Migration fixture','','models','','MIT','')`;
            await client`insert into event_sources(id,data) values('s',${client.json({ title: "Fixture", format: "ical", url: "https://example.invalid", enabled: true, etag: "fixture-etag" })})`;
            const fixtures = [
              [
                "org",
                "org",
                { slug: "org", title: "Fixture", members: ["migration-user"] },
              ],
              [
                "a",
                "article",
                {
                  slug: "fixture",
                  language: "ar",
                  title: "Fixture",
                  body: "body",
                },
              ],
              [
                "b",
                "article",
                {
                  slug: "fixture",
                  language: "en",
                  title: "Translation",
                  body: "body",
                  translationOf: "a",
                },
              ],
              [
                "e",
                "event",
                {
                  title: "Fixture",
                  start: "2027-01-01T12:00:00Z",
                  sourceId: "s",
                  imported: true,
                },
              ],
              [
                "d",
                "deployment",
                {
                  repo: "https://github.com/example/fixture",
                  port: 3210,
                  timeline: [
                    { status: "pending_manual", at: "2026-10-22T12:00:00Z" },
                  ],
                },
              ],
              ["r", "report", { itemId: "d", reason: "Fixture" }],
              ["hash", "invite", { label: "Fixture" }],
            ];
            for (const [id, type, data] of fixtures)
              await client`insert into records(id,type,owner,data,status) values(${id as string},${type as string},'u',${client.json(data as any)},${type === "deployment" ? "pending_manual" : type === "invite" ? "used" : "published"})`;
            // Register the four already-applied migrations exactly as the migrator does.
            await client`create schema drizzle`;
            await client`create table drizzle.__drizzle_migrations(id serial primary key,hash text not null,created_at bigint)`;
            await client`insert into drizzle.__drizzle_migrations(hash,created_at) values('legacy-fixture',${journal.entries[3].when})`;
          }
          execFileSync("pnpm", ["db:migrate"], {
            env: { ...process.env, DATABASE_URL: url.toString() },
            stdio: "pipe",
          });
          const [old] = await client`select to_regclass('public.records') old`;
          expect(old.old).toBeNull();
          if (legacy) {
            const [a] =
              await client`select translation_of from articles where id='b'`;
            expect(a.translation_of).toBe("a");
            const [m] =
              await client`select role from organization_members where user_id='u'`;
            expect(m.role).toBe("owner");
            const [s] =
              await client`select etag,enabled from event_sources where id='s'`;
            expect(s).toMatchObject({ etag: "fixture-etag", enabled: true });
            const [d] =
              await client`select port,status from deployments where id='d'`;
            expect(d).toMatchObject({ port: 3210, status: "pending_manual" });
            expect(await client`select * from deployment_history`).toHaveLength(
              1,
            );
            expect(
              (await client`select source_id from events where id='e'`)[0]
                .source_id,
            ).toBe("s");
            expect(
              (await client`select used_by from invite_codes`)[0].used_by,
            ).toBe("u");
          }
        } finally {
          await client?.end();
          await admin.unsafe(`DROP DATABASE IF EXISTS ${name}`);
          await admin.end();
        }
      },
      30000,
    );
});
