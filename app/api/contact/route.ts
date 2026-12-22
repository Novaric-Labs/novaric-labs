import { checkRateLimit } from "@/lib/rateLimit";

const inbox = "hello@novariclabs.com";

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
  try {
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        from: "Novaric Labs <website@forms.novariclabs.com>",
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
      }),
    });
    if (!result.ok || !(await result.json()).id) return unavailable();
    return Response.json({ ok: true });
  } catch {
    return unavailable();
  }
}
