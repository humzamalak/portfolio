"use client";

// Small parts every home version uses: footer links, role length, an expandable row.
import Link from "next/link";
import { ReactNode, useId, useState } from "react";
import type { HomeData } from "@/data/home";
import { CookieSettingsButton } from "@/components/consent";
import { useRoleDuration } from "./hooks";

export function Footer({ data, className, navClassName }: { data: HomeData; className?: string; navClassName?: string }) {
  return (
    <footer className={className}>
      <span>© {new Date().getFullYear()} {data.name}</span>
      <nav aria-label="Footer" className={navClassName}>
        <a href={data.linkedin} target="_blank" rel="me noopener noreferrer">LinkedIn</a>
        <a href={data.github} target="_blank" rel="me noopener noreferrer">GitHub</a>
        <Link href="/privacy/">Privacy</Link>
        <Link href="/terms/">Terms</Link>
        <CookieSettingsButton />
      </nav>
    </footer>
  );
}

export function Duration({ start, end }: { start: string; end?: string }) {
  return <>{useRoleDuration(start, end)}</>;
}

/** Button + panel that opens with grid rows 0fr -> 1fr. The caller styles `data-open`. */
export function Expand({ summary, children, className, buttonClassName, panelClassName, disabled }: { summary: ReactNode; children: ReactNode; className?: string; buttonClassName?: string; panelClassName?: string; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={className} data-open={open || undefined}>
      <button type="button" className={buttonClassName} aria-expanded={disabled ? undefined : open} aria-controls={disabled ? undefined : id} disabled={disabled} onClick={() => setOpen(o => !o)}>{summary}</button>
      <div className={panelClassName} id={id} inert={!open || undefined}><div>{children}</div></div>
    </div>
  );
}

export function WorkLink({ item, className, gh = "Source on GitHub ↗", cs = "Case study →" }: { item: HomeData["work"][number]; className?: string; gh?: ReactNode; cs?: ReactNode }) {
  return item.external
    ? <a className={className} href={item.href} target="_blank" rel="noopener noreferrer">{gh}</a>
    : <Link className={className} href={item.href}>{cs}</Link>;
}
