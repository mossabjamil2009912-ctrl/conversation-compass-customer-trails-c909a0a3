import { createFileRoute } from "@tanstack/react-router";
import { STUDY_KINDS } from "@/lib/study-sms";

// Short SMS link: /api/public/f/<8-char code><1-4> → redirect to a 1-hour signed URL of that study PDF.
export const Route = createFileRoute("/api/public/f/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const m = /^([a-z0-9]{8})([1-4])$/.exec(params.id);
        const kind = m ? STUDY_KINDS[Number(m[2]) - 1] : undefined;
        if (!m || !kind) return new Response("Not found", { status: 404 });
        const { supabaseAdmin: sb } = await import("@/lib/db.server");
        const { data } = await sb.storage.from("study-files").createSignedUrl(`${m[1]}/${kind}.pdf`, 3600);
        if (!data?.signedUrl) return new Response("الملف غير موجود", { status: 404 });
        return Response.redirect(data.signedUrl, 302);
      },
    },
  },
});
