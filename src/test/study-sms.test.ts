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
  it("one link only, ending with the inquiry number 773903901", () => {
    const b = studySmsBody("https://x.app/s/abcdefgh");
    expect(b.match(/https?:\/\//g)?.length).toBe(1);
    expect(b.endsWith("للاستفسار 773903901")).toBe(true);
  });
});
