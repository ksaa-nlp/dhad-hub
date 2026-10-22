import { describe, expect, it } from "vitest";
import {
  CURATOR_ACCOUNT,
  UPSTREAM_OWNERS,
  displayOwner,
  isCuratedListing,
} from "../src/lib/attribution";

describe("tool attribution", () => {
  it("never shows the curator account as owner of an external tool", () => {
    for (const id of ["tool:CAMeL Tools", "tool:Qutrub", "tool:Unknown X"]) {
      const shown = displayOwner({ id, owner: CURATOR_ACCOUNT });
      expect(shown).not.toContain(CURATOR_ACCOUNT);
      expect(shown).not.toMatch(/ضاد تيم|dhad/i);
    }
  });
  it("shows the real upstream owner in Arabic when known, else nothing", () => {
    expect(
      displayOwner({ id: "tool:CAMeL Tools", owner: CURATOR_ACCOUNT }),
    ).toBe("مختبر كامل، جامعة نيويورك أبوظبي");
    expect(displayOwner({ id: "tool:Qutrub", owner: CURATOR_ACCOUNT })).toBe(
      "طه زروقي",
    );
    expect(displayOwner({ id: "tool:Unknown X", owner: CURATOR_ACCOUNT })).toBe(
      "",
    );
    for (const v of Object.values(UPSTREAM_OWNERS))
      expect(v).not.toMatch(/[A-Za-z]/);
  });
  it("keeps real owners for non-curated items", () => {
    expect(displayOwner({ id: "hf:CAMeL-Lab/x", owner: "CAMeL-Lab" })).toBe(
      "CAMeL-Lab",
    );
    expect(isCuratedListing({ id: "user-item", owner: CURATOR_ACCOUNT })).toBe(
      false,
    );
  });
});
