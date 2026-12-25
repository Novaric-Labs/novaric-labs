import { checkRateLimit } from "@/lib/rateLimit";
import { createHash } from "node:crypto";

const inbox = "hello@novariclabs.com";
const sender = "Novaric Labs <website@forms.novariclabs.com>";

async function sendMessage(
  key: string,
  message: {
    to: string[];
    reply_to: string;
    subject: string;
    text: string;
    html?: string;
  },
  confirmationFor?: string,
): Promise<string | null> {
  const result = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      ...(confirmationFor && {
        "Idempotency-Key": "receipt/" + confirmationFor,
      }),
    },
    signal: AbortSignal.timeout(confirmationFor ? 5000 : 10000),
    body: JSON.stringify({ from: sender, ...message }),
  });
  if (!result.ok) return null;
  const { id } = await result.json();
  return typeof id === "string" && id ? id : null;
}

export async function POST(req: Request) {
  const invalid = () => Response.json({ ok: false }, { status: 400 });
  const unavailable = () => Response.json({ ok: false }, { status: 503 });
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return invalid();
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(req.url).origin) return invalid();
  if (Number(req.headers.get("content-length")) > 32000) return invalid();
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!checkRateLimit("contact:" + ip, { limit: 5, windowMs: 60000 })) {
    return Response.json({ ok: false }, { status: 429 });
  }
  const data = await req.json().catch(() => null);
  if (
    !data ||
    data.website ||
    typeof data.name !== "string" ||
    typeof data.email !== "string" ||
    typeof data.message !== "string" ||
    (data.company !== undefined && typeof data.company !== "string")
  )
    return invalid();
  const name = data.name.trim(),
    email = data.email.trim();
  const company = (data.company ?? "").trim(),
    message = data.message.trim();
  if (
    !name ||
    name.length > 100 ||
    !message ||
    message.length > 5000 ||
    company.length > 160 ||
    email.length > 254 ||
    /[\r\n]/.test(name + company + email) ||
    !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)
  )
    return invalid();

  const key = process.env.RESEND_API_KEY;
  if (!key) return unavailable();
  const recipient = createHash("sha256")
    .update(email.toLowerCase())
    .digest("hex");
  if (!checkRateLimit("receipt:" + recipient, { limit: 3, windowMs: 60000 })) {
    return Response.json({ ok: false }, { status: 429 });
  }

  let inquiryId: string | null;
  try {
    inquiryId = await sendMessage(key, {
      to: [inbox],
      reply_to: email,
      subject: "New inquiry from the Novaric Labs website",
      text: [
        "Name: " + name,
        "Company: " + (company || "Not provided"),
        "Email: " + email,
        "",
        message,
      ].join("\n"),
    });
    if (!inquiryId) return unavailable();
  } catch {
    return unavailable();
  }

  // Keep visitor-supplied content out of the automatic email. The inquiry
  // is already accepted, so a receipt failure must not trigger a resubmission.
  try {
    const receipt = await sendMessage(
      key,
      {
        to: [email],
        reply_to: inbox,
        subject: "We received your inquiry at Novaric Labs",
        html: confirmationHtml,
        text: [
          "Thanks for reaching out.",
          "We received your inquiry. Our team will review your message and be in touch soon.",
          "Want to add a detail or ask a question? Just reply to this email. It goes straight to our team.",
          "The Novaric Labs team",
          "Charlotte, NC | https://www.novariclabs.ai/ | hello@novariclabs.com",
        ].join("\n\n"),
      },
      inquiryId,
    );
    if (!receipt) console.warn("Contact confirmation declined", inquiryId);
  } catch {
    console.warn("Contact confirmation could not be verified", inquiryId);
  }
  return Response.json({ ok: true });
}

// Static HTML only. Never interpolate visitor input into this email.
const confirmationHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>We received your inquiry at Novaric Labs</title>
<style>
@media screen and (max-width:480px) {
  .copy { padding: 28px 22px !important; }
  .shell { padding: 12px 6px !important; }
  .headline { font-size: 32px !important; line-height: 37px !important; }
}
</style>
</head>
<body style="margin:0;padding:0;background:#edf4f5;color:#102f45">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">Our team will review your message and be in touch soon.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#edf4f5">
<tr><td align="center" class="shell" style="padding:32px 12px">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#fffef9" style="max-width:600px;border-radius:16px;overflow:hidden">
<tr><td bgcolor="#e1f5fb" style="border-bottom:4px solid #ffce50">
<a href="https://www.novariclabs.ai/" style="color:#102f45;text-decoration:none">
<img src="https://www.novariclabs.ai/novaric-email-charlotte.png" width="600" alt="Novaric Labs" style="display:block;width:100%;max-width:600px;height:auto;border:0;font:bold 25px 'Trebuchet MS',Arial,sans-serif;color:#102f45">
</a></td></tr>
<tr><td align="left" class="copy" style="padding:38px 40px 36px;font:17px/27px 'Segoe UI',Arial,sans-serif;color:#102f45">
<h1 class="headline" style="margin:0 0 20px;font:normal 40px/46px Georgia,serif;letter-spacing:-1px;color:#102f45">Thanks for reaching&nbsp;out.</h1>
<p style="margin:0 0 18px">We received your inquiry. Our team will review your message and be in touch soon.</p>
<p style="margin:0 0 26px">Want to add a detail or ask a question? Just reply to this email. It goes straight to our team.</p>
<p style="margin:0;color:#00695f;font-weight:bold">The Novaric Labs team</p>
</td></tr>
<tr><td align="center" bgcolor="#102f45" style="padding:21px 16px;font:15px/24px 'Segoe UI',Arial,sans-serif;color:#fffef9">
Charlotte, NC &nbsp; &middot; &nbsp; <a style="color:#ffce50;text-decoration:underline" href="https://www.novariclabs.ai/">novariclabs.ai</a><br>
<a style="color:#e1f5fb;text-decoration:none" href="mailto:hello@novariclabs.com">hello@novariclabs.com</a>
</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
