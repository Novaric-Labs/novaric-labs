import { anthropic, MODEL, EFFORT, hasApiKey, NOVARIC_CONTEXT } from "@/lib/anthropic";
import { checkRateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const maxDuration = 30;

type QualifierAnswers = {
  industry?: string;
  teamSize?: string;
  painPoint?: string;
  stack?: string;
  readiness?: string;
};

const SYSTEM_PROMPT = `You are an AI engagement strategist at Novaric Labs. A prospective client has answered a short questionnaire about their operation. Write them a candid, useful assessment of whether AI/agentic automation is a good fit for their workflow right now, and what an engagement with Novaric Labs might look like.

${NOVARIC_CONTEXT}

The visitor has COMPLETED the fit check. Never suggest another fit check. Respond to the person who runs this business in 80 to 120 words total. Write three short paragraphs with at most two sentences each. Plain text only.
1. Suggest one practical first step based on the task and tools described. Explain whether AI is useful or simpler software would work better.
2. Explain what we could build or set up together. Include one specific measure to compare before and after. Never invent savings, statistics, past results or claims about other customers.
3. End with one short invitation to discuss a specific detail using the contact button below.
Skip project timelines and sales pitches. Avoid technical shorthand and jargon such as CRM, workflow, agent, scoping, enablement, stack, runbook or retainer. Use everyday words.`;

export async function POST(req: Request) {
  if (!hasApiKey()) {
    return Response.json(
      { error: "The qualifier is not configured. Set ANTHROPIC_API_KEY to enable it." },
      { status: 503 }
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!checkRateLimit(ip, { limit: 10, windowMs: 60_000 })) {
    return Response.json(
      { error: "Too many requests. Please wait a moment before trying again." },
      { status: 429 }
    );
  }

  let answers: QualifierAnswers;
  try {
    const body = await req.json();
    answers = body.answers ?? {};
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const userPrompt = `Here are the prospect's answers:

- Industry: ${answers.industry || "Not specified"}
- Team size: ${answers.teamSize || "Not specified"}
- Biggest operational pain point: ${answers.painPoint || "Not specified"}
- Current software stack: ${answers.stack || "Not specified"}
- Automation readiness (how much is documented / repeatable today): ${answers.readiness || "Not specified"}

Write their personalized fit assessment.`;

  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      // Headroom for thinking tokens, which count against max_tokens. The
      // assessment itself is 2-3 paragraphs.
      max_tokens: 4096,
      output_config: { effort: EFFORT },
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    });

    const text = response.content
      .map((block) => (block.type === "text" ? block.text : ""))
      .join("\n")
      .trim();

    return Response.json({ assessment: text });
  } catch (err) {
    console.error("[novaric] qualify error:", err);
    return Response.json(
      { error: "We couldn't generate an assessment right now. Please try again, or email hello@novariclabs.com." },
      { status: 500 }
    );
  }
}
