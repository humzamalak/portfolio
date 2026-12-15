"use client";

import { FormEvent, ReactNode, useState } from "react";
import { useRouter } from "next/navigation";
import { Turnstile } from "./turnstile";

// Same behaviour as the old home page form: client checks, POST /api/contact (Pages Function),
// then /thank-you/. Each home version passes its own class names and labels.
type Field = "name" | "email" | "message";
type FieldErrors = Partial<Record<Field, string>>;

export function validate(values: Record<Field, string>): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  else if (values.name.length > 200) errors.name = "Please keep your name under 200 characters.";
  if (!values.email.trim()) errors.email = "Please enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (!values.message.trim()) errors.message = "Please tell me a little about what you are working on.";
  else if (values.message.length > 5000) errors.message = "Please keep the message under 5,000 characters.";
  return errors;
}

export type ContactClasses = { form?: string; field?: string; label?: string; input?: string; textarea?: string; error?: string; button?: string; alert?: string; prefix?: string };

type Props = {
  email: string;
  classes: ContactClasses;
  labels?: Partial<Record<Field, ReactNode>>;
  /** Text shown before each input, e.g. "#SBATCH --job-name=". */
  prefixes?: Partial<Record<Field, ReactNode>>;
  placeholders?: Partial<Record<Field, string>>;
  submit?: ReactNode;
  sending?: ReactNode;
};

export function ContactForm({ email, classes, labels = {}, prefixes = {}, placeholders = {}, submit = "Send message", sending = "Sending..." }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [attempts, setAttempts] = useState(0);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = { name: String(form.get("name") ?? ""), email: String(form.get("email") ?? ""), message: String(form.get("message") ?? "") };
    const fieldErrors = validate(values);
    setErrors(fieldErrors);
    setServerError("");
    if (Object.keys(fieldErrors).length > 0) {
      // Leave the error state too, or the alert shows "Please try again" with no reason.
      setStatus("idle");
      event.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(fieldErrors)[0]}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      // "company" is the hidden honeypot field: people leave it empty, many bots fill it.
      const payload = { ...values, company: String(form.get("company") ?? ""), turnstileToken };
      const response = await fetch("/api/contact", { method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" } });
      if (response.ok) { router.push("/thank-you/"); return; }
      const data = await response.json().catch(() => ({})) as { error?: string };
      setServerError(data.error ?? "The message could not be sent.");
      setStatus("error");
      setAttempts(count => count + 1);
    } catch {
      setServerError("The network request failed.");
      setStatus("error");
      setAttempts(count => count + 1);
    }
  }

  const props = (name: Field) => ({
    name,
    id: `contact-${name}`,
    placeholder: placeholders[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
    onChange: () => errors[name] && setErrors(current => ({ ...current, [name]: undefined })),
  });
  const field = (name: Field, control: ReactNode) => (
    <div className={classes.field}>
      <label className={classes.label} htmlFor={`contact-${name}`}>{labels[name] ?? name[0].toUpperCase() + name.slice(1)}</label>
      {prefixes[name] ? <span className={classes.prefix} aria-hidden="true">{prefixes[name]}</span> : null}
      {control}
      {errors[name] && <span className={classes.error} id={`contact-${name}-error`}>{errors[name]}</span>}
    </div>
  );

  return (
    <form className={classes.form} onSubmit={onSubmit} noValidate>
      {field("name", <input className={classes.input} {...props("name")} autoComplete="name" required maxLength={200} />)}
      {field("email", <input className={classes.input} {...props("email")} type="email" autoComplete="email" required />)}
      {field("message", <textarea className={classes.textarea ?? classes.input} {...props("message")} required rows={5} maxLength={5000} />)}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="contact-company">Company (leave empty)</label>
        <input id="contact-company" name="company" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <Turnstile onToken={setTurnstileToken} resetKey={attempts} className={classes.field} />
      <button className={classes.button} disabled={status === "sending"} aria-busy={status === "sending"}>{status === "sending" ? sending : submit}</button>
      <p className={classes.alert} role="alert">{status === "error" && <>{serverError} Please try again, or email me at <a href={`mailto:${email}`}>{email}</a>.</>}</p>
    </form>
  );
}
