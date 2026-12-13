// Sends site email through Resend. Does nothing (and never throws) until RESEND_API_KEY is set,
// so a mail problem can never block a claim, a review or a staff decision.

const FROM = process.env.EMAIL_FROM ?? "DineBranson <hello@team.dinebranson.com>";
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dinebranson.com";

export const staffInbox = () =>
  (process.env.STAFF_NOTIFY_EMAIL ?? "").split(",").map((s) => s.trim()).filter((s) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s));

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export const siteUrl = (path: string) => `${SITE}${path}`;

type Mail = { to: string | string[]; subject: string; heading: string; lines: string[]; button?: { label: string; url: string } };

function layout(m: Mail) {
  const btn = m.button
    ? `<p style="margin:24px 0"><a href="${esc(m.button.url)}" style="background:#a90329;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px;display:inline-block">${esc(m.button.label)}</a></p>`
    : "";
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#1c1c1c;max-width:560px;margin:0 auto;padding:24px">
<p style="font-size:20px;font-weight:800;color:#a90329;margin:0 0 16px">DineBranson</p>
<h1 style="font-size:22px;margin:0 0 12px">${esc(m.heading)}</h1>
${m.lines.map((l) => `<p style="font-size:16px;line-height:1.5;margin:0 0 12px">${l}</p>`).join("\n")}
${btn}
<p style="font-size:13px;color:#4a4a4a;margin:24px 0 0">DineBranson.com, a Save on Branson site · (888) 995-8717</p>
</div>`;
}

/** `lines` are HTML: pass anything a visitor typed through esc() first. */
export async function sendEmail(m: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = (Array.isArray(m.to) ? m.to : [m.to]).filter(Boolean);
  if (!key || !to.length) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM, to, subject: m.subject, html: layout(m),
        text: [m.heading, ...m.lines.map((l) => l.replace(/<[^>]+>/g, "")), m.button ? `${m.button.label}: ${m.button.url}` : ""].filter(Boolean).join("\n\n"),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
