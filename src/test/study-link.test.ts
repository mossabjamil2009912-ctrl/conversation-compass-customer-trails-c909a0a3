import { describe, expect, it } from "vitest";
import { buildStudyLink } from "@/lib/study-link.server";

describe("system-file redirector", () => {
  it("uses the project's own published URL with the same file code", () => {
    expect(buildStudyLink("abcdefgh")).toBe("https://conversation-compass-customer-trails.lovable.app/s/abcdefgh");
  });
  it.each(["", "abcdefg", "abcdefghi", "../files", "ABCDefgh", "ab?defgh"])("rejects invalid code %s", (code) => {
    expect(() => buildStudyLink(code)).toThrow();
  });
});
