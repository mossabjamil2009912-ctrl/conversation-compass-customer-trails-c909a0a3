import { createFileRoute } from "@tanstack/react-router";

// Short SMS link: /s/<8-char code> → redirect to a 1-hour signed URL of that customer's «ملف المنظومة».
export const Route = createFileRoute("/s/$code")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!/^[a-z0-9]{8}$/.test(params.code)) return new Response("Not found", { status: 404 });
        const { supabaseAdmin: sb } = await import("@/lib/db.server");
        const path = `${params.code}/system.pdf`;
        const bucket = sb.storage.from("study-files");
        const [v, d] = await Promise.all([bucket.createSignedUrl(path, 3600), bucket.createSignedUrl(path, 3600, { download: "ACTES-system.pdf" })]);
        if (!v.data?.signedUrl || !d.data?.signedUrl) return new Response("الملف غير موجود", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
        const esc = (u: string) => u.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
        const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>ملف المنظومة - أكتس</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f4f4f5;font-family:system-ui,Tahoma,sans-serif;color:#1f1f21}.c{background:#fff;border-radius:16px;padding:28px 22px;width:min(360px,90vw);text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.08)}h1{font-size:22px;margin:0 0 4px;color:#d71920}p{margin:0 0 20px;color:#555}a{display:block;padding:14px;border-radius:10px;font-weight:700;text-decoration:none;margin-top:10px}.d{background:#d71920;color:#fff}.o{border:1.5px solid #d71920;color:#d71920}</style></head><body><div class="c"><h1>أكتس ACTES</h1><p>ملف منظومتك الشمسية جاهز</p><a class="d" href="${esc(d.data.signedUrl)}">تحميل ملف المنظومة</a><a class="o" href="${esc(v.data.signedUrl)}">فتح الملف</a><p style="margin:18px 0 0;font-size:13px">للإستفسار 773903901</p></div></body></html>`;
        return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
      },
    },
  },
});
