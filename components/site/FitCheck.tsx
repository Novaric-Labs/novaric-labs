"use client";

import { useState } from "react";

type Answers = {
  industry: string;
  teamSize: string;
  painPoint: string;
  stack: string;
  readiness: string;
};

type Step = {
  key: keyof Answers;
  question: string;
  helper: string;
  options?: string[];
  placeholder?: string;
};

const STEPS: Step[] = [
  {
    key: "industry",
    question: "What industry are you in?",
    helper: "Pick the closest fit.",
    options: [
      "Property Management",
      "Financial Services",
      "Healthcare Operations",
      "Legal",
      "Logistics",
      "Other",
    ],
  },
  {
    key: "teamSize",
    question: "How many people do this work?",
    helper: "Include anyone involved in the task.",
    options: ["Just me / under 5", "5–25", "25–100", "100–500", "500+"],
  },
  {
    key: "painPoint",
    question: "What task slows your team down?",
    helper: "Describe an example and what you want to improve.",
    placeholder:
      "We copy orders from email into spreadsheets and sometimes miss an item.",
  },
  {
    key: "stack",
    question: "What software do you run today?",
    helper: "List the tools you use for this task.",
    placeholder: "e.g. AppFolio, Gmail, Slack, a few spreadsheets, QuickBooks",
  },
  {
    key: "readiness",
    question: "Does everyone follow the same steps?",
    helper: "Choose the closest description.",
    options: [
      "It's all in people's heads",
      "Loosely documented",
      "Mostly documented & repeatable",
      "Fully documented with clear rules",
    ],
  },
];

const EMPTY: Answers = {
  industry: "",
  teamSize: "",
  painPoint: "",
  stack: "",
  readiness: "",
};

/**
 * The five-question fit check. Same questions and the same /api/qualify
 * route as before; promoted to its own section and restyled.
 */
export default function FitCheck() {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const current = STEPS[step];
  const value = answers[current.key];
  const isLast = step === STEPS.length - 1;
  const canAdvance = Boolean(value && value.trim());

  function setValue(v: string) {
    setAnswers((a) => ({ ...a, [current.key]: v }));
  }

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/qualify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      if (!data.assessment?.trim())
        throw new Error("Please try again or contact us directly.");
      setResult(data.assessment);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setStarted(false);
    setStep(0);
    setAnswers(EMPTY);
    setResult(null);
    setError(null);
  }

  return (
    <section className="fit" id="fit">
      <div className="wrap">
        <h2>Could AI help with this task?</h2>
        <p>
          Answer five questions for a free suggestion. No email required.
          Claude, an AI service, reviews your answers. Leave out private or
          customer information.
        </p>
        {!started && !result && (
          <button
            type="button"
            className="btn fill"
            onClick={() => setStarted(true)}
          >
            Start the fit check
          </button>
        )}

        {started && !result && (
          <div className="fit-panel">
            <div className="dots" aria-hidden="true">
              {STEPS.map((s, i) => (
                <i key={s.key} className={i <= step ? "on" : undefined} />
              ))}
            </div>
            <span className="mono">
              Step {step + 1} of {STEPS.length}
            </span>
            <h3>{current.question}</h3>
            <p className="helper">{current.helper}</p>

            {current.options ? (
              <fieldset className="opts">
                <legend className="sr-only">{current.question}</legend>
                {current.options.map((opt) => {
                  const selected = value === opt;
                  return (
                    <label key={opt} className={selected ? "opt sel" : "opt"}>
                      <input
                        type="radio"
                        name={current.key}
                        value={opt}
                        checked={selected}
                        onChange={() => setValue(opt)}
                        className="sr-only"
                      />
                      <i aria-hidden="true" />
                      {opt}
                    </label>
                  );
                })}
              </fieldset>
            ) : (
              <textarea
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={current.placeholder}
                rows={4}
                aria-label={current.question}
              />
            )}

            {error && (
              <span className="err" role="alert">
                {error}
              </span>
            )}

            <div className="assess-nav">
              <button
                type="button"
                className="linkish mono"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0 || loading}
              >
                ‹ Back
              </button>

              {isLast ? (
                <button
                  type="button"
                  className="btn fill sm"
                  onClick={submit}
                  disabled={!canAdvance || loading}
                >
                  {loading ? "Reading…" : "See my results"}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => setStep((s) => s + 1)}
                  disabled={!canAdvance}
                >
                  Next ›
                </button>
              )}
            </div>
          </div>
        )}

        {result && (
          <div className="fit-panel">
            <span className="mono">Your AI fit check</span>
            <div role="status" className="out thin-scroll">
              {result.split(/\n\n+/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="assess-nav">
              <button type="button" className="linkish mono" onClick={reset}>
                ‹ Start over
              </button>
              <a className="btn fill sm" href="#contact">
                Talk to us about this
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
