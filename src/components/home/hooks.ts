"use client";

import { RefObject, useEffect, useRef, useState, useSyncExternalStore } from "react";

/** True once the element has been on screen. It never goes back to false, so reveals run once. */
export function useInView<T extends Element>(threshold = 0.2): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || inView) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setInView(true); observer.disconnect(); } }, { threshold });
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, inView]);
  return [ref, inView];
}

/** Current time, updated every `ms`. Null until mounted, so server and client HTML match. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const first = window.setTimeout(() => setNow(new Date()), 0);
    const id = window.setInterval(() => setNow(new Date()), ms);
    return () => { window.clearTimeout(first); window.clearInterval(id); };
  }, [ms]);
  return now;
}

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
export function useReducedMotion() {
  return useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
}

/** Counts from 0 to `to` once `start` is true. Returns `to` at once when motion is reduced. */
export function useCountUp(to: number, start: boolean, duration = 900) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start || reduced) return;
    let frame = 0;
    const began = performance.now();
    const tick = (time: number) => {
      const t = Math.min(1, (time - began) / duration);
      setValue(to * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, start, duration, reduced]);
  return reduced && start ? to : value;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monthYear = (value: string) => `${MONTHS[Number(value.slice(5, 7)) - 1]} ${value.slice(0, 4)}`;

/** Whole months between two YYYY-MM values, end inclusive. */
export function monthsBetween(start: string, end?: string) {
  const now = new Date();
  const [sy, sm] = start.split("-").map(Number);
  const [ey, em] = end ? end.split("-").map(Number) : [now.getFullYear(), now.getMonth() + 1];
  return (ey - sy) * 12 + (em - sm) + 1;
}

/**
 * Length of a role. Past roles (month ranges from the CV) count both end months, like a CV:
 * Mar 2021 - May 2021 = 3 mo. The current role counts whole months from the exact start day
 * to `now`, so 12 Jan 2026 to 30 Nov 2026 = 10 mo.
 */
export function roleMonths(start: string, end: string | undefined, now: Date) {
  if (end) return monthsBetween(start, end);
  const [sy, sm, sd = 1] = start.split("-").map(Number);
  let months = (now.getFullYear() - sy) * 12 + (now.getMonth() + 1 - sm);
  if (now.getDate() < sd) months -= 1;
  return Math.max(0, months);
}

/** Role length as text. A current role is computed in the visitor's browser, so it never goes stale. */
export function useRoleDuration(start: string, end?: string) {
  const now = useNow(60 * 60 * 1000);
  if (end) return formatMonths(roleMonths(start, end, new Date()));
  if (!now) return "";
  const months = roleMonths(start, end, now);
  return months < 1 ? "less than 1 mo" : formatMonths(months);
}

export function formatMonths(months: number) {
  const y = Math.floor(months / 12), m = months % 12;
  return [y ? `${y} yr` : "", m ? `${m} mo` : ""].filter(Boolean).join(" ") || "1 mo";
}

/** UK wall-clock time as HH:MM:SS, or a placeholder before mount. */
export function ukTime(now: Date | null) {
  return now ? now.toLocaleTimeString("en-GB", { timeZone: "Europe/London", hour12: false }) : "--:--:--";
}

