import { describe, expect, it } from "vitest";
import { serviceFamilies } from "@/lib/content";
import { enquirySchema } from "@/lib/validation";

describe("foundation domain boundaries", () => {
  it("keeps the complete service family catalogue non-empty", () => {
    expect(serviceFamilies.length).toBeGreaterThanOrEqual(17);
    expect(
      serviceFamilies.every(
        (service) => service.slug && service.items.length > 0,
      ),
    ).toBe(true);
  });
  it("requires consent and a useful brief", () => {
    expect(
      enquirySchema.safeParse({
        name: "A",
        email: "bad",
        service: "x",
        stage: "x",
        brief: "short",
        idempotencyKey: "too-short",
        consent: false,
      }).success,
    ).toBe(false);
  });
});

import { minorUnits } from "@/lib/billing";
it("parses currency without rounding or accepting excess precision", () => {
  expect(minorUnits("12.3", 2)).toBe(1230);
  expect(minorUnits("12.345", 2)).toBeNull();
  expect(minorUnits("12", 0)).toBe(12);
  expect(minorUnits("1e3", 2)).toBeNull();
});
