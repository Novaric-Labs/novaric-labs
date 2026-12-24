"use client";

import { useState, type FormEvent } from "react";

const EMAIL = "hello@novariclabs.com";

type Fields = {
  name: string;
  company: string;
  email: string;
  message: string;
};

type Errors = Partial<Record<keyof Fields, string>>;

const EMPTY: Fields = { name: "", company: "", email: "", message: "" };

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "Please add your name.";
  if (!f.email.trim()) {
    e.email = "Please add your email.";
  } else if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(f.email.trim())) {
    e.email = "That email doesn't look right.";
  }
  if (!f.message.trim())
    e.message = "Tell us a little about what you're working on.";
  return e;
}

export default function Contact() {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );

  function update(key: keyof Fields, value: string) {
    setFields((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(fields);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (status === "sending") return;
    const website = new FormData(e.currentTarget as HTMLFormElement).get(
      "website",
    );
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          website,
          name: fields.name,
          company: fields.company,
          email: fields.email,
          message: fields.message,
        }),
      });
      if (!res.ok || !(await res.json()).ok)
        throw new Error("Form submission failed");
      setStatus("done");
      setFields(EMPTY);
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="contact" id="contact">
      <div className="wrap split">
        <div className="head">
          <h2>What do you want to build or improve?</h2>
          <p>
            Tell us about your business, where you’re based and what you’d like
            to change. We’ll follow up to discuss your project or arrange an
            on-site visit.
          </p>
          <p className="email">
            Prefer email?{" "}
            <a className="ul" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
          </p>
        </div>

        {status === "done" ? (
          <div className="form-done" role="status">
            <h3>Thanks for reaching out.</h3>
            <p>
              Your inquiry has been sent. We’ll reply to the email address you
              provided.
            </p>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="contact-form">
            <div className="two">
              <div className="field">
                <label className="mono" htmlFor="name">
                  Name
                </label>
                <input
                  id="name"
                  maxLength={100}
                  type="text"
                  autoComplete="name"
                  value={fields.name}
                  onChange={(e) => update("name", e.target.value)}
                  aria-invalid={!!errors.name}
                  placeholder="Jordan Lee"
                />
                {errors.name && (
                  <span className="err" role="alert">
                    {errors.name}
                  </span>
                )}
              </div>

              <div className="field">
                <label className="mono" htmlFor="company">
                  Company <em>(optional)</em>
                </label>
                <input
                  id="company"
                  maxLength={160}
                  type="text"
                  autoComplete="organization"
                  value={fields.company}
                  onChange={(e) => update("company", e.target.value)}
                  placeholder="Acme Services"
                />
              </div>
            </div>

            <div className="field">
              <label className="mono" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                maxLength={254}
                type="email"
                autoComplete="email"
                value={fields.email}
                onChange={(e) => update("email", e.target.value)}
                aria-invalid={!!errors.email}
                placeholder="jordan@example.com"
              />
              {errors.email && (
                <span className="err" role="alert">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="field">
              <label className="mono" htmlFor="message">
                What are you working on?
              </label>
              <textarea
                id="message"
                maxLength={5000}
                rows={5}
                value={fields.message}
                onChange={(e) => update("message", e.target.value)}
                aria-invalid={!!errors.message}
                placeholder="We track quotes in three inboxes and need an easier way to follow up."
              />
              {errors.message && (
                <span className="err" role="alert">
                  {errors.message}
                </span>
              )}
            </div>

            <input
              hidden
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            <p className="mb-4 text-sm">
              We use Resend to email your inquiry to our team. Please leave out
              passwords and private customer details.
            </p>
            <div className="submit">
              <button
                type="submit"
                className="btn fill"
                disabled={status === "sending"}
              >
                {status === "sending" ? "Sending…" : "Send inquiry"}
              </button>
              {status === "error" && (
                <span className="err" role="alert">
                  We couldn’t confirm delivery. Your message is still here.
                  Please try again or email {EMAIL}.
                </span>
              )}
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
