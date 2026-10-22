import { describe, expect, it } from "vitest";
import { ar } from "../src/i18n/ar";
import { en } from "../src/i18n/en";
import { formatDate } from "../src/i18n";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
function files(dir: string): string[] {
 return readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(join(dir,e.name)) : [join(dir,e.name)]);
}
describe("single-language UI", () => {
 it("keeps dictionary keys paired and translations distinct", () => {
  expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
  for (const key of Object.keys(ar) as (keyof typeof ar)[]) {
   expect(ar[key], key).not.toBe(en[key]);
   for (const value of [ar[key],en[key]]) expect(value).not.toMatch(/[\u0600-\u06ff].* \/ .*\p{Script=Latin}|\p{Script=Latin}.* \/ .*[\u0600-\u06ff]/u);
  }
 });
 it("has no bilingual slash labels in components", () => {
  for (const file of files("src/components")) {
   for (const line of readFileSync(file,"utf8").split("\n")) expect(line, file).not.toMatch(/[\u0600-\u06ff].* \/ .*\p{Script=Latin}|\p{Script=Latin}.* \/ .*[\u0600-\u06ff]/u);
  }
 });
 it("formats dates consistently for each locale", () => {
  expect(formatDate("2026-10-22T15:30:00Z","en")).toBe("22 Oct 2026");
  expect(formatDate("2026-10-22T15:30:00Z","ar")).toContain("2026");
  expect(formatDate("bad", "en")).toBe("—");
 });
});
