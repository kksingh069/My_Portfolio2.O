// Opens a WhatsApp chat with me. The number is only in Vercel (WHATSAPP_NUMBER), not in this public code.
import { SITE } from "@/lib/content";

export const dynamic = "force-dynamic";

export function GET(request) {
  const number = (process.env.WHATSAPP_NUMBER || "").replace(/\D/g, "");
  if (!number) return Response.redirect(new URL("/", request.url));
  const hello = `Hi ${SITE.name.split(" ")[0]}, I saw your portfolio and want to talk about `;
  return Response.redirect(`https://wa.me/${number}?text=${encodeURIComponent(hello)}`);
}
