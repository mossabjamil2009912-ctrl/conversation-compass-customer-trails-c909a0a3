/** Use the fixed published project URL, never a signed storage URL or caller-supplied origin. */
export function buildStudyLink(code: string): string {
  if (!/^[a-z0-9]{8}$/.test(code)) throw new Error("رمز الملف غير صالح");
  return `https://conversation-compass-customer-trails.lovable.app/s/${code}`;
}
