import { describe, expect, it } from "vitest";
import { normalizeYemeniPhone, studyIntroBody, studyLinkBody, SMS_SINGLE_PART_LIMIT } from "@/lib/study-sms";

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
  it("first message is the company name and ready notice, with no link", () => {
    expect(studyIntroBody()).toBe("أكتس لأنظمة الطاقة وحلولها\nملف منظومتك جاهز ...");
  });
  it("second message is the link plus «للاستفسار : 773903901»", () => {
    expect(studyLinkBody("https://acte.lovable.app/s/abcdefgh")).toBe("https://acte.lovable.app/s/abcdefgh\nللاستفسار : 773903901");
  });
  it("each message fits one 70-character Arabic SMS", () => {
    expect(SMS_SINGLE_PART_LIMIT).toBe(70);
    expect(studyIntroBody().length).toBeLessThanOrEqual(70);
    expect(studyLinkBody("https://acte.lovable.app/s/abcdefgh").length).toBeLessThanOrEqual(70);
  });
  it("refuses a long link rather than sending multiple SMS parts", () => {
    expect(() => studyLinkBody("https://conversation-compass-customer-trails.lovable.app/s/abcdefgh")).toThrow();
  });
});
