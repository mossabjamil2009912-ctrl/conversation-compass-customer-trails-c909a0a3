// Shared rules for the study-link SMS (browser-safe).
export const STUDY_KINDS = ["system"] as const;
export type StudyKind = (typeof STUDY_KINDS)[number];

export const CONTACT_PHONE = "773903901";
export const SMS_COOLDOWN_MS = 2 * 60 * 1000;
export const SMS_SINGLE_PART_LIMIT = 70;

const toLatin = (s: string) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660));
/** Yemeni mobile (77/78/73/71/70, 9 digits, optional 0/967/+967) → "+9677XXXXXXXX", else null. */
export function normalizeYemeniPhone(raw: string): string | null {
  let s = toLatin(raw).replace(/[\s\-().]/g, "");
  if (s.startsWith("+")) s = s.slice(1); else if (s.startsWith("00")) s = s.slice(2);
  if (s.startsWith("967")) s = s.slice(3);
  s = s.replace(/^0/, "");
  return /^7[01378]\d{7}$/.test(s) ? "+967" + s : null;
}

export const SMS_LATIN_PART_LIMIT = 160;
/** The single study SMS: "ACTES-" then the system-file link, plain ASCII so it stays one 160-char segment. */
export function studySmsBody(link: string): string {
  const body = `ACTES-\n${link}`;
  if (!/^[\x20-\x7e\n]+$/.test(body) || body.length > SMS_LATIN_PART_LIMIT) throw new Error("رابط غير صالح للرسالة");
  return body;
}
