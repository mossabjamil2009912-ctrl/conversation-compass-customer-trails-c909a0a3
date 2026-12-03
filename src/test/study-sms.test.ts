import { describe, expect, it } from "vitest";
import { normalizeYemeniPhone, studySmsBody } from "@/lib/study-sms";

describe("study SMS", () => {
  it("accepts Yemeni mobiles 77/78/73/71/70 in any common form", () => {
    expect(normalizeYemeniPhone("773903901")).toBe("+967773903901");
    expect(normalizeYemeniPhone("0712345678")).toBe("+967712345678");
    expect(normalizeYemeniPhone("+967 70 123 4567")).toBe("+967701234567");
    expect(normalizeYemeniPhone("٧٧٣٩٠٣٩٠١")).toBe("+967773903901");
  });
  it("rejects other numbers", () => {
    expect(normalizeYemeniPhone("753903901")).toBeNull();
    expect(normalizeYemeniPhone("77390390")).toBeNull();
  });
  it("one message: ACTES- then the system-file link", () => {
    expect(studySmsBody("https://conversation-compass-customer-trails.lovable.app/s/abcdefgh")).toBe("ACTES-\nhttps://conversation-compass-customer-trails.lovable.app/s/abcdefgh");
  });
  it("stays within one 160-character SMS", () => {
    expect(studySmsBody("https://conversation-compass-customer-trails.lovable.app/s/abcdefgh").length).toBeLessThanOrEqual(160);
  });
  it("refuses a too-long or non-Latin link rather than splitting", () => {
    expect(() => studySmsBody("https://x.app/s/" + "a".repeat(160))).toThrow();
    expect(() => studySmsBody("رابط")).toThrow();
  });
});
