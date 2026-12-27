// Sends the "Let's talk" form to my inbox, from my own Gmail.
// It needs GMAIL_USER and GMAIL_APP_PASSWORD in Vercel (see .env.example).
import nodemailer from "nodemailer";
import { SITE } from "@/lib/content";
import { checkTalk, cleanTalk } from "@/lib/talkRules";

const PER_HOUR = 5; // messages from one visitor
const seen = new Map(); // address → times. Each server keeps its own list, enough to stop simple spam.

function tooMany(ip) {
  const hourAgo = Date.now() - 3600_000;
  const times = (seen.get(ip) || []).filter((t) => t > hourAgo);
  if (times.length >= PER_HOUR) return true;
  if (seen.size > 5000) seen.clear();
  seen.set(ip, [...times, Date.now()]);
  return false;
}

const safe = (text) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function letter({ name, email, what, why }) {
  const part = (title, text) => text && `
    <p style="margin:28px 0 6px;font-size:14px;color:#2b4bff">${title}</p>
    <p style="margin:0;font-size:17px;line-height:1.55;white-space:pre-wrap">${safe(text)}</p>`;
  return `<div style="background:#f2f1ec;padding:36px 28px;font-family:Arial,sans-serif;color:#0a0a0a">
    <h1 style="margin:0;font-size:28px;letter-spacing:-0.03em;line-height:1.15">${safe(name)} wants to talk</h1>
    <p style="margin:8px 0 0;font-size:16px"><a href="mailto:${safe(email)}" style="color:#2b4bff">${safe(email)}</a></p>
    ${part("What", what)}${part("Why", why)}
    <p style="margin:36px 0 0;font-size:14px;color:#66645e">Sent from your portfolio. Press Reply to answer ${safe(name)}.</p>
  </div>`;
}

export async function POST(request) {
  // Only our own page may send, and only a small JSON
  const origin = request.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== request.headers.get("host")) return Response.json({ error: "Not allowed" }, { status: 403 });
  const body = await request.text();
  if (body.length > 20_000) return Response.json({ error: "Too long" }, { status: 413 });
  let data;
  try { data = JSON.parse(body); } catch { return Response.json({ error: "Not JSON" }, { status: 400 }); }

  if (data?.website) return Response.json({ ok: true }); // a hidden field that only bots fill in
  const talk = cleanTalk(data);
  const wrong = checkTalk(talk);
  if (Object.keys(wrong).length) return Response.json({ wrong }, { status: 400 });

  const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) return Response.json({ error: "Email is not set up" }, { status: 503 });
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown")) {
    return Response.json({ error: "Too many messages" }, { status: 429 });
  }

  const name = talk.name.replace(/\s+/g, " ");
  try {
    const gmail = nodemailer.createTransport({
      host: "smtp.gmail.com", port: 465, secure: true,
      auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
      connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000,
    });
    await gmail.sendMail({
      from: { name: "Portfolio", address: GMAIL_USER },
      to: SITE.email,
      replyTo: { name, address: talk.email },
      subject: `${name} wants to talk`,
      text: `${name}\n${talk.email}\n\nWhat:\n${talk.what}\n${talk.why && `\nWhy:\n${talk.why}\n`}`,
      html: letter({ ...talk, name }),
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Talk email failed:", error.message);
    return Response.json({ error: "Could not send" }, { status: 502 });
  }
}
