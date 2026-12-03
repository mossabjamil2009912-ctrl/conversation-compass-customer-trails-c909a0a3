import { createFileRoute } from "@tanstack/react-router";

// Short SMS link: /s/<8-char code> → redirect to a 1-hour signed URL of that customer's «ملف المنظومة».
export const Route = createFileRoute("/s/$code")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!/^[a-z0-9]{8}$/.test(params.code)) return new Response("Not found", { status: 404 });
        const { supabaseAdmin: sb } = await import("@/lib/db.server");
        const { data } = await sb.storage.from("study-files").createSignedUrl(`${params.code}/system.pdf`, 3600);
        if (!data?.signedUrl) return new Response("الملف غير موجود", { status: 404 });
        return Response.redirect(data.signedUrl, 302);
      },
    },
  },
});
