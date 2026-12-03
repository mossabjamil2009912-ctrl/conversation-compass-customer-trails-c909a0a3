// Shared rules for the study-link SMS (browser-safe).
export const STUDY_KINDS = ["quote", "pvsyst", "sld", "feasibility"] as const;
export type StudyKind = (typeof STUDY_KINDS)[number];
export const STUDY_LABEL: Record<StudyKind, string> = { quote: "عرض السعر", pvsyst: "دراسة الإنتاج", sld: "المخطط", feasibility: "دراسة الجدوى" };
export const CONTACT_PHONE = "773903901";
export const SMS_COOLDOWN_MS = 2 * 60 * 1000;

const toLatin = (s: string) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660));
/** Yemeni mobile (77/78/73/71/70, 9 digits, optional 0/967/+967) → "+9677XXXXXXXX", else null. */
export function normalizeYemeniPhone(raw: string): string | null {
  let s = toLatin(raw).replace(/[\s\-().]/g, "");
  if (s.startsWith("+")) s = s.slice(1); else if (s.startsWith("00")) s = s.slice(2);
  if (s.startsWith("967")) s = s.slice(3);
  s = s.replace(/^0/, "");
  return /^7[01378]\d{7}$/.test(s) ? "+967" + s : null;
}

export function studySmsBody(links: Partial<Record<StudyKind, string>>): string {
  const rows = STUDY_KINDS.filter((k) => links[k]).map((k) => `${STUDY_LABEL[k]}:\n${links[k]}`);
  return `أكتس للطاقة الشمسية\nملفات منظومتك جاهزة:\n${rows.join("\n")}\nللاستفسار: ${CONTACT_PHONE}`;
}
