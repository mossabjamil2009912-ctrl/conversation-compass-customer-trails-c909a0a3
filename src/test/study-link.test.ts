import { afterEach, describe, expect, it, vi } from "vitest";
import { shortenStudyLink } from "@/lib/study-link.server";
import { studySmsBody } from "@/lib/study-sms";

afterEach(() => vi.unstubAllGlobals());

describe("system-file link shortening", () => {
  it("passes the app redirect to is.gd and produces one SMS segment", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, text: async () => "https://is.gd/aB3xYz\n" });
    vi.stubGlobal("fetch", fetchMock);
    const original = "https://conversation-compass-customer-trails.lovable.app/s/abcdefgh";
    const link = await shortenStudyLink(original);
    const endpoint = fetchMock.mock.calls[0]?.[0];
    expect(endpoint).toBeInstanceOf(URL);
    if (!(endpoint instanceof URL)) throw new Error("Missing shortener request");
    expect(endpoint.origin).toBe("https://is.gd");
    expect(endpoint.searchParams.get("url")).toBe(original);
    expect(link.length).toBe(20);
    expect(studySmsBody(link).length).toBeLessThanOrEqual(70);
  });

  it.each([
    { ok: false, text: "Error: rate limited" },
    { ok: true, text: "https://other.example/abcdef" },
    { ok: true, text: "https://is.gd/abcdefg" },
    { ok: true, text: "https://is.gd/abcdef?extra=1" },
  ])("rejects failed or invalid responses without a long-link fallback: $text", async ({ ok, text }) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok, text: async () => text }));
    await expect(shortenStudyLink("https://example.com/s/abcdefgh")).rejects.toThrow();
  });

  it("fails safely on network errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("timeout")));
    await expect(shortenStudyLink("https://example.com/s/abcdefgh")).rejects.toThrow();
  });
});