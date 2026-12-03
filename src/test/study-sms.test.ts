import { describe, expect, it } from "vitest";
import { normalizeYemeniPhone, studySmsBody, SMS_SINGLE_PART_LIMIT } from "@/lib/study-sms";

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
  it("one link only, ending with the inquiry number 773903901", () => {
    const b = studySmsBody("https://acte.lovable.app/s/abcdefgh");
    expect(b.match(/https?:\/\//g)?.length).toBe(1);
    expect(b.endsWith("773903901")).toBe(true);
  });
  it("fits the redirector link into a single 70-character Arabic SMS", () => {
    expect(SMS_SINGLE_PART_LIMIT).toBe(70);
    expect(studySmsBody("https://acte.lovable.app/s/abcdefgh").length).toBe(69);
  });
  it("refuses a long link rather than sending multiple SMS parts", () => {
    expect(() => studySmsBody("https://conversation-compass-customer-trails.lovable.app/s/abcdefgh")).toThrow();
  });
});
