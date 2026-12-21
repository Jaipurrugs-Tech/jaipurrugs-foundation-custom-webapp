import { describe, expect, it } from "vitest";
import { sameName, sharedContactMessage } from "./poc";

describe("sameName", () => {
  it("ignores case and spacing", () => {
    expect(sameName("Anshul", "  anshul ")).toBe(true);
    expect(sameName("Anshul  Jain", "anshul jain")).toBe(true);
  });
  it("tells different names apart", () => {
    expect(sameName("Anshul", "Rohit")).toBe(false);
    expect(sameName(null, "Rohit")).toBe(false);
  });
});

describe("sharedContactMessage", () => {
  it("names the other trip and both ways out", () => {
    const text = sharedContactMessage({
      phone: "+91 99999999",
      savedName: "Anshul",
      otherTrips: [{ visit_date: "2026-10-06", visit_type: "Industrial Visit" }],
      totalOther: 1,
    });
    expect(text).toContain("“Anshul”, the contact on 1 other trip (6 Oct 2026, Industrial Visit)");
    expect(text).toContain("enter their own phone number");
    expect(text).toContain("edit them in Leads");
  });
  it("counts several other trips", () => {
    const text = sharedContactMessage({
      phone: "+91 9999999999",
      savedName: "Saurabh",
      otherTrips: [{ visit_date: "2026-10-27", visit_type: "Village / Field Visit" }],
      totalOther: 2,
    });
    expect(text).toContain("2 other trips (27 Oct 2026, Village / Field Visit, and 1 more)");
  });
});
