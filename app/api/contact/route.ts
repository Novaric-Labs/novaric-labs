import { checkRateLimit } from "@/lib/rateLimit";
import { createHash } from "node:crypto";

const inbox = "hello@novariclabs.com";
const sender = "Novaric Labs <website@forms.novariclabs.com>";

async function sendMessage(
  key: string,
  message: { to: string[]; reply_to: string; subject: string; text: string },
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
        text: [
          "Thanks for reaching out to Novaric Labs!",
          "We received your inquiry. Our team will review your message and be in touch soon.",
          "If you’d like to add anything, just reply to this email.",
          "The Novaric Labs team",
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
