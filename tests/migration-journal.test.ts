import { expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";

type Entry = { idx: number; when: number; tag: string };
const journal: { entries: Entry[] } = JSON.parse(
  readFileSync("drizzle/meta/_journal.json", "utf8"),
);
// Drizzle's migrator only applies a migration whose `when` is newer than the
// last applied one, so a reordered or back-dated entry is silently skipped.
it("journal migrations are contiguous, strictly ordered and all present", () => {
  const entries = journal.entries;
  expect(entries.length).toBeGreaterThan(0);
  entries.forEach((entry, i) => {
    expect(entry.idx, entry.tag).toBe(i);
    expect(
      entry.tag.startsWith(String(i).padStart(4, "0") + "_"),
      entry.tag,
    ).toBe(true);
    expect(existsSync(`drizzle/${entry.tag}.sql`), entry.tag).toBe(true);
    expect(
      existsSync(`drizzle/meta/${String(i).padStart(4, "0")}_snapshot.json`),
      entry.tag,
    ).toBe(true);
    if (i > 0)
      expect(entry.when, entry.tag).toBeGreaterThan(entries[i - 1].when);
  });
  const files = readdirSync("drizzle").filter((f) => f.endsWith(".sql"));
  expect(files.sort()).toEqual(entries.map((e) => `${e.tag}.sql`).sort());
});
it("snapshots form one chain", () => {
  let previous = "00000000-0000-0000-0000-000000000000";
  journal.entries.forEach((_, i) => {
    const snapshot = JSON.parse(
      readFileSync(
        `drizzle/meta/${String(i).padStart(4, "0")}_snapshot.json`,
        "utf8",
      ),
    );
    expect(snapshot.prevId, `snapshot ${i}`).toBe(previous);
    previous = snapshot.id;
  });
});
