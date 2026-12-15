"use client";

import { useEffect, useRef } from "react";

// Cloudflare Turnstile spam check for the contact form. It shows only when
// NEXT_PUBLIC_TURNSTILE_SITE_KEY is set at build time. The server checks the token only
// when TURNSTILE_SECRET_KEY is set, so set both together.
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SCRIPT_ID = "cf-turnstile-script";
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (element: HTMLElement, options: { sitekey: string; callback: (token: string) => void; "expired-callback": () => void; "error-callback": () => void }) => string;
  remove: (widgetId: string) => void;
  reset: (widgetId: string) => void;
};
declare global { interface Window { turnstile?: TurnstileApi } }

function loadScript(): Promise<TurnstileApi> {
  return new Promise((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = SCRIPT_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile did not load"))));
    script.addEventListener("error", () => reject(new Error("Turnstile did not load")));
  });
}

/** Renders the widget and reports the current token (empty when there is none). `resetKey` changes force a new token. */
export function Turnstile({ onToken, resetKey, className }: { onToken: (token: string) => void; resetKey?: number; className?: string }) {
  const element = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const callback = useRef(onToken);
  useEffect(() => { callback.current = onToken; }, [onToken]);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !element.current) return;
    let cancelled = false;
    loadScript().then(api => {
      if (cancelled || !element.current) return;
      widget.current = api.render(element.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: token => callback.current(token),
        "expired-callback": () => callback.current(""),
        "error-callback": () => callback.current(""),
      });
    }).catch(() => callback.current(""));
    return () => {
      cancelled = true;
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, []);

  // A token works once, so get a new one after each send attempt.
  useEffect(() => {
    if (resetKey && widget.current && window.turnstile) { window.turnstile.reset(widget.current); callback.current(""); }
  }, [resetKey]);

  if (!TURNSTILE_SITE_KEY) return null;
  return <div ref={element} className={className} />;
}
