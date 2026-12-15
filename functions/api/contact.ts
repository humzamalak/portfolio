interface Env {
  RESEND_API_KEY: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  CONTACT_FROM_NAME?: string;
  /** Turnstile secret key. When it is set, every request must carry a valid Turnstile token. */
  TURNSTILE_SECRET_KEY?: string;
}

type PagesContext = { request: Request; env: Env };

// Largest body accepted: the three fields at their limits plus a Turnstile token, with room to spare.
const MAX_BODY_BYTES = 16 * 1024;

// Pages that may post to this endpoint. Browsers always send Origin on a cross-site POST,
// so a request from another site is refused here. Requests with no Origin (curl, scripts)
// are still limited by Turnstile and the Cloudflare rate limiting rule.
const ALLOWED_ORIGIN = /^https:\/\/((www\.)?humzamalak\.dev|([a-z0-9-]+\.)?humza-portfolio\.pages\.dev)$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

// Same-origin only: no CORS headers are sent, so the browser blocks the JSON POST from other sites.
const json = (data: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

// Removes control characters (CR and LF included) so a name cannot add lines to the subject.
const oneLine = (value: string) => value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();

async function turnstileOk(secret: string, token: unknown, ip: string | null): Promise<boolean> {
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  if (ip) form.append("remoteip", ip);
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const result = await response.json() as { success?: boolean };
    return result.success === true;
  } catch { return false; }
}

// Same message text gives the same key, so a retry after a lost response does not send a second
// email. Resend keeps keys for 24 hours (https://resend.com/docs/dashboard/emails/idempotency-keys).
async function idempotencyKey(name: string, email: string, message: string) {
  const data = new TextEncoder().encode(JSON.stringify([name, email, message]));
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  return "contact-" + Array.from(hash, b => b.toString(16).padStart(2, "0")).join("");
}

export const onRequestPost = async ({ request, env }: PagesContext) => {
  const origin = request.headers.get("Origin");
  if (origin && !ALLOWED_ORIGIN.test(origin)) return json({ error: "Forbidden." }, 403);
  // Only JSON. A cross-site HTML form can send text/plain without a CORS check, but not application/json.
  if (!(request.headers.get("Content-Type") ?? "").toLowerCase().startsWith("application/json")) return json({ error: "Invalid request." }, 415);
  if (Number(request.headers.get("Content-Length") ?? 0) > MAX_BODY_BYTES) return json({ error: "The message is too long." }, 413);

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return json({ error: "The message is too long." }, 413);
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch { return json({ error: "Invalid request." }, 400); }

  const text = (key: string) => (typeof body[key] === "string" ? (body[key] as string) : "");
  const name = oneLine(text("name"));
  const email = text("email").trim();
  const message = text("message").trim();

  // Honeypot: the "company" field is hidden from people. A bot that fills it gets a normal
  // success reply, so it does not learn that it was caught, and no email is sent.
  if (text("company")) return json({ message: "Contact form submitted successfully." });

  if (!name || !email || !message) return json({ error: "Name, email, and message are required." }, 400);
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return json({ error: "Please enter a valid email address." }, 400);
  if (name.length > 200 || email.length > 320 || message.length > 5000) return json({ error: "The message is too long." }, 400);

  if (env.TURNSTILE_SECRET_KEY && !(await turnstileOk(env.TURNSTILE_SECRET_KEY, body.turnstileToken, request.headers.get("CF-Connecting-IP")))) {
    return json({ error: "The spam check failed. Please reload the page and try again." }, 403);
  }
  if (!env.RESEND_API_KEY) return json({ error: "Email service is not configured." }, 503);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": await idempotencyKey(name, email, message),
      },
      body: JSON.stringify({
        from: `${env.CONTACT_FROM_NAME ?? "Portfolio Contact"} <${env.CONTACT_FROM_EMAIL ?? "onboarding@resend.dev"}>`,
        to: [env.CONTACT_TO_EMAIL ?? "humzatmalak@gmail.com"],
        reply_to: email,
        subject: `New portfolio enquiry from ${name.slice(0, 100)}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      }),
    });
    if (!response.ok) return json({ error: "The email service could not accept this message." }, 502);
    return json({ message: "Contact form submitted successfully." });
  } catch { return json({ error: "The email service could not be reached." }, 502); }
};
