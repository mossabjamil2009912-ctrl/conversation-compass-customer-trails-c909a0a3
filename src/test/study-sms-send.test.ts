import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  maybeSingle: vi.fn(),
  list: vi.fn(),
  update: vi.fn(),
}));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({ inputValidator: () => ({ handler: (handler: unknown) => handler }) }),
}));
vi.mock("@/lib/db.server", () => ({
  supabaseAdmin: {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: mocks.maybeSingle }) }),
      update: mocks.update,
    }),
    storage: { from: () => ({ list: mocks.list }) },
  },
}));

import { sendStudySms } from "@/lib/study-sms.functions";
const send = sendStudySms as unknown as (args: {
  data: { code: string; origin: string };
}) => Promise<{ ok: boolean }>;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("study SMS dispatch", () => {
  function prepare() {
    vi.stubEnv("QUICKCONNECT_API_KEY", "test-only-not-a-real-key");
    mocks.maybeSingle.mockResolvedValue({ data: { phone: "+967773903901", status: "pending" } });
    mocks.list.mockResolvedValue({ data: [{ name: "system.pdf" }] });
    mocks.update.mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) });
  }

  it("sends one short-link message after finding the uploaded system PDF", async () => {
    prepare();
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, text: async () => "https://is.gd/aB3xYz" })
      .mockResolvedValueOnce({ ok: true, text: async () => "{}" });
    vi.stubGlobal("fetch", fetchMock);
    expect(await send({ data: { code: "abcdefgh", origin: "https://conversation-compass-customer-trails.lovable.app" } })).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const request = fetchMock.mock.calls[1]?.[1] as { body: string } | undefined;
    if (!request) throw new Error("Missing SMS request");
    const payload = JSON.parse(request.body) as { to: string; body: string; channel: string };
    expect(payload.to).toBe("+967773903901");
    expect(payload.channel).toBe("sms");
    expect(payload.body.length).toBe(68);
    expect(payload.body.match(/https:\/\/\S+/g)).toEqual(["https://is.gd/aB3xYz"]);
    expect(mocks.update).toHaveBeenCalledWith({ status: "sent", error: null });
  });

  it("never calls the SMS provider when shortening fails", async () => {
    prepare();
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, text: async () => "Error" });
    vi.stubGlobal("fetch", fetchMock);
    await expect(send({ data: { code: "abcdefgh", origin: "https://example.com" } })).rejects.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(mocks.update).not.toHaveBeenCalled();
  });
});