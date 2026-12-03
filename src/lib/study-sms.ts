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

const fit = (b: string) => {
  if (b.length > SMS_SINGLE_PART_LIMIT) throw new Error("الرسالة أطول من الحد المسموح");
  return b;
};
/** First SMS: company name + ready notice. */
export function studyIntroBody(): string {
  return fit("أكتس لأنظمة الطاقة وحلولها\nملف منظومتك جاهز ...");
}
/** Second SMS: the system-file link + inquiry number. */
export function studyLinkBody(link: string): string {
  return fit(`${link}\nللاستفسار : ${CONTACT_PHONE}`);
}
