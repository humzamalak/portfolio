"use client";

// Version picker for /prototype/<n>/ (the guide's "/prototype" step): each version renders
// full size on its own route, keys 1-3 switch, R replays the entry motion, W swaps in
// worst-case data, H hides the bar. Remove this file and app/prototype once a version is picked.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { HomeData } from "@/data/home";
import { worstCase } from "@/data/home";
import Runbook from "@/components/home/v1-runbook";
import ControlRoom from "@/components/home/v2-control";
import JobQueue from "@/components/home/v3-queue";
import styles from "./prototype.module.css";

export const VERSIONS = [
  { id: "1", name: "Runbook", Component: Runbook },
  { id: "2", name: "Control room", Component: ControlRoom },
  { id: "3", name: "Job queue", Component: JobQueue },
];

// Kept in module scope so the W toggle survives switching versions (client navigation).
let worstMemo = false;

function typing(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

export default function PrototypeView({ data, version }: { data: HomeData; version: string }) {
  const router = useRouter();
  const [worst, setWorstState] = useState(() => worstMemo);
  const setWorst = (next: (w: boolean) => boolean) => setWorstState(w => { worstMemo = next(w); return worstMemo; });
  const [replay, setReplay] = useState(0);
  const [hidden, setHidden] = useState(false);
  const current = VERSIONS.find(v => v.id === version) ?? VERSIONS[0];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || typing(event.target)) return;
      const key = event.key.toLowerCase();
      if (VERSIONS.some(v => v.id === key)) router.push(`/prototype/${key}/`, { scroll: false });
      else if (key === "r") { setReplay(n => n + 1); window.scrollTo({ top: 0 }); }
      else if (key === "w") setWorst(w => !w);
      else if (key === "h") setHidden(h => !h);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const { Component } = current;
  return (
    <>
      <Component key={`${current.id}-${replay}-${worst}`} data={worst ? worstCase(data) : data} />
      {!hidden && (
        <nav className={styles.bar} aria-label="Prototype versions">
          <span className={styles.tag}>Prototype</span>
          {VERSIONS.map(v => (
            <button key={v.id} type="button" className={styles.option} aria-current={v.id === current.id ? "page" : undefined} onClick={() => router.push(`/prototype/${v.id}/`, { scroll: false })}>
              <kbd>{v.id}</kbd><span>{v.name}</span>
            </button>
          ))}
          <span className={styles.sep} aria-hidden="true" />
          <button type="button" className={styles.option} aria-pressed={worst} onClick={() => setWorst(w => !w)}><kbd>W</kbd><span>Worst-case data</span></button>
          <button type="button" className={styles.option} onClick={() => { setReplay(n => n + 1); window.scrollTo({ top: 0 }); }}><kbd>R</kbd><span>Replay</span></button>
          <button type="button" className={styles.option} onClick={() => setHidden(true)} aria-label="Hide the bar (press H to show it again)"><kbd>H</kbd></button>
        </nav>
      )}
    </>
  );
}
