import { describe, expect, it } from "vitest";
import { formatEventTitle } from "@/i18n";

describe("formatEventTitle", () => {
  it("translates English deadline titles on the Arabic site and keeps acronyms", () => {
    expect(formatEventTitle("ACL 2027 deadline", "ar")).toBe(
      "موعد تقديم ACL 2027",
    );
    expect(formatEventTitle("EMNLP 2027 Submission Deadline", "ar")).toBe(
      "موعد تقديم EMNLP 2027",
    );
  });

  it("leaves English titles unchanged on the English site", () => {
    expect(formatEventTitle("ACL 2027 deadline", "en")).toBe(
      "ACL 2027 deadline",
    );
  });

  it("leaves titles that are not deadline labels unchanged", () => {
    expect(formatEventTitle("سوق عكاظ للشعر", "ar")).toBe("سوق عكاظ للشعر");
  });
});
