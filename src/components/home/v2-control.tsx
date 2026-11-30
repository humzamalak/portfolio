"use client";

// Version 2, "Control room": a dark ops dashboard. Live edge readout from Cloudflare,
// a command palette (Ctrl/Cmd+K or /), career timeline as a Gantt chart, work opens in a side sheet.
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { HomeData, WorkItem } from "@/data/home";
import { CookieSettingsButton } from "@/components/consent";
import { ContactForm } from "./contact-form";
import { monthsBetween, useRoleDuration, monthYear, useCountUp, useEdgeTrace, useInView, useNow, usePageBackground, ukTime } from "./hooks";
import s from "./v2-control.module.css";

const noSubscribe = () => () => {};
const CAREER_START = new Date("2020-11-02T09:00:00Z");

function spotlight(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--x", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--y", `${event.clientY - rect.top}px`);
}

function Tile({ className = "", children, label, ...rest }: React.HTMLAttributes<HTMLElement> & { label?: string }) {
  return (
    <section className={`${s.tile} ${className}`} onPointerMove={spotlight} aria-label={label} {...rest}>
      {children}
    </section>
  );
}

function Uptime({ now }: { now: Date | null }) {
  if (!now) return <span className={s.uptimeValue}>— d — h — m — s</span>;
  let t = Math.max(0, Math.floor((now.getTime() - CAREER_START.getTime()) / 1000));
  const d = Math.floor(t / 86400); t -= d * 86400;
  const h = Math.floor(t / 3600); t -= h * 3600;
  const m = Math.floor(t / 60); const sec = t - m * 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return <span className={s.uptimeValue}>{d.toLocaleString("en-GB")}<small>d</small> {pad(h)}<small>h</small> {pad(m)}<small>m</small> {pad(sec)}<small>s</small></span>;
}

function MetricTile({ m, index }: { m: HomeData["metrics"][number]; index: number }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const value = useCountUp(m.value, inView);
  const fill = Math.min(1, m.value / 100);
  return (
    <Tile className={s.metric} label={m.label}>
      <div ref={ref}>
        <p className={s.tileLabel}>Metric {String(index + 1).padStart(2, "0")}</p>
        <strong className={s.metricValue}>{value.toLocaleString("en-GB", { minimumFractionDigits: m.decimals, maximumFractionDigits: m.decimals })}<span>{m.suffix}</span></strong>
        <p className={s.metricLabel}>{m.label}</p>
        <div className={s.bar} aria-hidden="true"><i style={{ transform: `scaleX(${inView ? fill : 0})`, transitionDelay: `${index * 80}ms` }} /></div>
        <small className={s.metricSource}>{m.source}</small>
      </div>
    </Tile>
  );
}

function Gantt({ roles }: { roles: HomeData["roles"] }) {
  const [selected, setSelected] = useState(0);
  const start = useMemo(() => roles.reduce((min, r) => (r.start < min ? r.start : min), roles[0]?.start ?? "2020-11"), [roles]);
  const total = monthsBetween(start);
  const firstYear = Number(start.slice(0, 4));
  const years = Array.from({ length: new Date().getFullYear() - firstYear + 1 }, (_, i) => firstYear + i);
  const role = roles[selected];
  const duration = useRoleDuration(role?.start ?? "2020-11", role?.end);
  return (
    <div className={s.gantt}>
      <div className={s.ganttChart}>
        <div className={s.ganttRow} aria-hidden="true">
          <span />
          <div className={s.ganttTrack}>{years.map(y => <span key={y} className={s.ganttYear} style={{ left: `${((monthsBetween(start, `${y}-01`) - 1) / total) * 100}%` }}>{y}</span>)}</div>
        </div>
        <ul className={s.ganttList}>
          {roles.map((r, i) => {
            const left = ((monthsBetween(start, r.start) - 1) / total) * 100;
            const width = (monthsBetween(r.start, r.end) / total) * 100;
            return (
              <li key={r.id} className={s.ganttRow}>
                <span className={s.ganttName} aria-hidden="true">{r.company}</span>
                <div className={s.ganttTrack}>
                  <button type="button" className={s.ganttBar} data-current={!r.end || undefined} aria-pressed={selected === i} style={{ left: `${Math.max(0, left)}%`, width: `max(${width}%, 10px)` }} onClick={() => setSelected(i)} onMouseEnter={() => setSelected(i)} onFocus={() => setSelected(i)}>
                    <span className={s.srOnly}>{r.role} at {r.company}, {monthYear(r.start)} to {r.end ? monthYear(r.end) : "now"}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      {role && (
        <div className={s.ganttDetail} aria-live="polite">
          <p className={s.tileLabel}>{monthYear(role.start)} – {role.end ? monthYear(role.end) : "now"} · {duration}</p>
          <h3>{role.role}</h3>
          <p className={s.ganttCo}>{role.company}{role.location ? ` · ${role.location}` : ""}</p>
          <p>{role.summary}</p>
          {role.achievements.length > 0 && <ul className={s.achievements}>{role.achievements.map(a => <li key={a}>{a}</li>)}</ul>}
          {role.highlights.length > 0 && <ul className={s.chips}>{role.highlights.slice(0, 5).map(h => <li key={h}>{h}</li>)}</ul>}
        </div>
      )}
    </div>
  );
}

function Sheet({ item, onClose }: { item: WorkItem | null; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<WorkItem | null>(item);
  // Keep the last item on screen while the sheet slides out.
  if (item && item !== shown) setShown(item);
  useEffect(() => {
    if (!item) return;
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); previous?.focus(); };
  }, [item, onClose]);
  const open = !!item;
  return (
    <div className={s.sheetWrap} data-open={open || undefined} aria-hidden={!open} inert={!open || undefined}>
      <div className={s.scrim} onClick={onClose} />
      <div ref={ref} className={s.sheet} role="dialog" aria-modal="true" aria-label={shown?.title ?? "Project"} tabIndex={-1} onTransitionEnd={() => !item && setShown(null)}>
        {shown && <>
          <div className={s.sheetTop}><p className={s.tileLabel}>{shown.category}</p><button type="button" className={s.iconBtn} onClick={onClose} aria-label="Close">Esc</button></div>
          <h2 className={s.sheetTitle}>{shown.title}</h2>
          {shown.description && <p className={s.sheetText}>{shown.description}</p>}
          {shown.problem && <><h3 className={s.sheetH}>Problem</h3><p className={s.sheetText}>{shown.problem}</p></>}
          {shown.lesson && <><h3 className={s.sheetH}>Incident: {shown.lesson.title}</h3><p className={s.sheetText}>{shown.lesson.body}</p></>}
          {shown.tags.length > 0 && <ul className={s.chips}>{shown.tags.map(t => <li key={t}>{t}</li>)}</ul>}
          <div className={s.sheetActions}>
            {shown.external
              ? <a className={s.btn} href={shown.href} target="_blank" rel="noopener noreferrer">Source on GitHub ↗</a>
              : <Link className={s.btn} href={shown.href}>Full case study →</Link>}
          </div>
        </>}
      </div>
    </div>
  );
}

type Command = { id: string; label: string; hint: string; run: () => void };

function Palette({ onClose, commands }: { onClose: () => void; commands: Command[] }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const results = commands.filter(c => (c.label + " " + c.hint).toLowerCase().includes(query.trim().toLowerCase()));
  useEffect(() => { input.current?.focus(); }, []);
  const run = (c?: Command) => { if (!c) return; onClose(); c.run(); };
  return (
    <div className={s.paletteWrap} onClick={onClose}>
      <div className={s.palette} role="dialog" aria-modal="true" aria-label="Command palette" onClick={e => e.stopPropagation()}>
        <input ref={input} className={s.paletteInput} value={query} onChange={e => { setQuery(e.target.value); setIndex(0); }} placeholder="Type a command or search…" aria-label="Search commands" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={results[index] ? `cmd-${results[index].id}` : undefined}
          onKeyDown={e => {
            if (e.key === "ArrowDown") { e.preventDefault(); setIndex(i => Math.min(results.length - 1, i + 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setIndex(i => Math.max(0, i - 1)); }
            else if (e.key === "Enter") { e.preventDefault(); run(results[index]); }
            else if (e.key === "Escape") { e.preventDefault(); onClose(); }
          }} />
        <ul id="palette-list" role="listbox" className={s.paletteList}>
          {results.length === 0 && <li className={s.paletteEmpty}>No match. Try “work” or “email”.</li>}
          {results.map((c, i) => (
            <li key={c.id} id={`cmd-${c.id}`} role="option" aria-selected={i === index} className={s.paletteItem} onMouseMove={() => setIndex(i)} onClick={() => run(c)}>
              <span>{c.label}</span><small>{c.hint}</small>
            </li>
          ))}
        </ul>
        <p className={s.paletteFoot}><kbd>↑</kbd><kbd>↓</kbd> move · <kbd>Enter</kbd> run · <kbd>Esc</kbd> close</p>
      </div>
    </div>
  );
}

export default function ControlRoom({ data }: { data: HomeData }) {
  usePageBackground("#0a0b0d");
  const router = useRouter();
  const now = useNow(1000);
  const edge = useEdgeTrace();
  const [sheet, setSheet] = useState<WorkItem | null>(null);
  const [palette, setPalette] = useState(false);
  const [toast, setToast] = useState("");
  const [filter, setFilter] = useState<string | null>(null);
  const isMac = useSyncExternalStore(noSubscribe, () => /Mac|iPhone|iPad/.test(navigator.userAgent), () => true);

  const notify = useCallback((text: string) => { setToast(text); window.setTimeout(() => setToast(""), 1800); }, []);
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  const commands: Command[] = [
    { id: "work", label: "Go to work", hint: "Section", run: () => go("work") },
    { id: "experience", label: "Go to experience", hint: "Section", run: () => go("experience") },
    { id: "contact", label: "Send a message", hint: "Section", run: () => go("contact") },
    { id: "email", label: "Copy email address", hint: data.email, run: () => navigator.clipboard?.writeText(data.email).then(() => notify("Email copied"), () => notify(data.email)) },
    ...data.work.map((w, i) => ({ id: `w${i}`, label: w.title, hint: w.external ? "GitHub" : "Case study", run: () => (w.external ? window.open(w.href, "_blank", "noopener") : router.push(w.href)) })),
    { id: "projects", label: "All projects", hint: "Page", run: () => router.push("/projects/") },
    { id: "github", label: "Open GitHub", hint: "External", run: () => window.open(data.github, "_blank", "noopener") },
    { id: "linkedin", label: "Open LinkedIn", hint: "External", run: () => window.open(data.linkedin, "_blank", "noopener") },
  ];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = ["INPUT", "TEXTAREA"].includes(el.tagName);
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); setPalette(p => !p); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const closeSheet = useCallback(() => setSheet(null), []);
  const matches = (w: WorkItem) => !filter || w.tags.some(t => t.toLowerCase().includes(filter.toLowerCase())) || w.description.toLowerCase().includes(filter.toLowerCase());

  return (
    <div className={s.root}>
      <header className={s.status}>
        <Link href="/" className={s.brand}><span className={s.dot} aria-hidden="true" />humza<span className={s.brandDim}>.malak</span></Link>
        <div className={s.statusItems}>
          <span className={s.ok}>All systems normal</span>
          <span className={s.statusEdge} title="Read from Cloudflare /cdn-cgi/trace for this request">{edge ? <>edge <b>{edge.colo}</b> · {edge.loc} · {edge.http} · {edge.tls}</> : <>edge <b>local</b></>}</span>
          <span className={s.tnum}>{ukTime(now)} UK</span>
        </div>
        <button type="button" className={s.kbdBtn} onClick={() => setPalette(true)} aria-label="Open command palette"><span>Search</span><kbd>{isMac ? "⌘" : "Ctrl"}</kbd><kbd>K</kbd></button>
      </header>

      <main className={s.grid}>
        <Tile className={s.hero} label="Introduction">
          <p className={s.tileLabel}>{data.role} · {data.place}</p>
          <h1 className={s.h1}>Infrastructure that <span>stays quiet.</span></h1>
          <p className={s.intro}>{data.intro}</p>
          <div className={s.actions}>
            <a className={s.btn} href="#contact">Send a message</a>
            <button type="button" className={s.btnGhost} onClick={() => setPalette(true)}>Open command palette <kbd>/</kbd></button>
          </div>
        </Tile>

        <Tile className={s.uptime} label="Career uptime">
          <p className={s.tileLabel}>Career uptime · since Nov 2020</p>
          <Uptime now={now} />
          <p className={s.muted}>Counting from my first DevSecOps role. {data.roles.length} roles so far.</p>
        </Tile>

        <Tile className={s.now} label="Current work">
          <p className={s.tileLabel}><span className={s.pulse} aria-hidden="true" />Running now · LSE</p>
          <ul className={s.nowList}>{data.now.map(n => <li key={n}>{n}</li>)}</ul>
        </Tile>

        <Tile className={s.goalTile} label="Next">
          <p className={s.tileLabel}>Next</p>
          <p className={s.goalText}>{data.goal}</p>
        </Tile>

        <Tile className={s.edgeTile} label="This request">
          <p className={s.tileLabel}>This request</p>
          {edge ? <p className={s.edgeBig}>{edge.colo}</p> : <p className={s.edgeBig}>—</p>}
          <p className={s.muted}>{edge ? `This page was served from Cloudflare's ${edge.colo} data centre to you in ${edge.loc}, over ${edge.http} and ${edge.ip}. Nothing is stored.` : "Served by the local dev server. On humzamalak.dev this shows the Cloudflare data centre that answered you."}</p>
        </Tile>

        {data.metrics.map((m, i) => <MetricTile key={m.label} m={m} index={i} />)}

        <Tile className={s.stack} label="Stack">
          <div className={s.tileHead}><p className={s.tileLabel}>Stack · filter work</p>{filter && <button type="button" className={s.clear} onClick={() => setFilter(null)}>Clear</button>}</div>
          <div className={s.stackGroups}>
            {data.stack.map(g => (
              <div key={g.group} className={s.stackGroup}>
                <p>{g.group}</p>
                <ul className={s.chips}>{g.items.map(t => <li key={t}><button type="button" aria-pressed={filter === t} onClick={() => setFilter(f => (f === t ? null : t))}>{t}</button></li>)}</ul>
              </div>
            ))}
          </div>
          <span className={s.srOnly} aria-live="polite">{filter ? `${data.work.filter(matches).length} projects use ${filter}` : ""}</span>
        </Tile>

        <div id="work" className={s.workHead}>
          <h2 className={s.h2}>Work</h2>
          <p className={s.muted}>{filter ? `${data.work.filter(matches).length} of ${data.work.length} match “${filter}”` : "Open one to see the problem and the incident behind it."}</p>
        </div>
        {data.work.map((w, i) => (
          <Tile key={w.title + i} className={s.work} data-dim={!matches(w) || undefined} label={w.title}>
            <button type="button" className={s.workBtn} onClick={() => setSheet(w)} aria-haspopup="dialog">
              <span className={s.tileLabel}>{String(i + 1).padStart(2, "0")} · {w.category}</span>
              <span className={s.workTitle}>{w.title}</span>
              {w.description && <span className={s.workDesc}>{w.description}</span>}
              {w.tags.length > 0 && <span className={s.workTags}>{w.tags.slice(0, 4).map(t => <em key={t}>{t}</em>)}</span>}
              <span className={s.workOpen} aria-hidden="true">Open →</span>
            </button>
          </Tile>
        ))}
        <div className={s.workAll}><Link className={s.link} href="/projects/">All projects and repos →</Link></div>

        <Tile id="experience" className={s.timeline} label="Experience">
          <div className={s.tileHead}><p className={s.tileLabel}>Experience · hover or tab through the bars</p></div>
          <Gantt roles={data.roles} />
          <div className={s.edu}>{data.education.map(e => <span key={e}>{e}</span>)}</div>
        </Tile>

        <Tile id="contact" className={s.contact} label="Contact">
          <p className={s.tileLabel}>Open a ticket</p>
          <h2 className={s.h2}>Have a system that needs calm?</h2>
          <p className={s.muted}>Tell me where the friction is. I&apos;ll reply with a clear next step, not a sales funnel. Or email <a className={s.link} href={`mailto:${data.email}`}>{data.email}</a>.</p>
          <ContactForm email={data.email} submit="Submit ticket" sending="Submitting…" labels={{ message: "What are you working on?" }} placeholders={{ name: "Your name", email: "you@company.com", message: "A migration, a platform, a stubborn incident…" }} classes={{ form: s.form, field: s.field, label: s.label, input: s.input, error: s.error, button: s.btn, alert: s.alert }} />
        </Tile>
      </main>

      <footer className={s.footer}>
        <span>© {new Date().getFullYear()} {data.name}</span>
        <nav aria-label="Footer">
          <a href={data.linkedin} target="_blank" rel="me noopener noreferrer">LinkedIn</a>
          <a href={data.github} target="_blank" rel="me noopener noreferrer">GitHub</a>
          <Link href="/privacy/">Privacy</Link>
          <Link href="/terms/">Terms</Link>
          <CookieSettingsButton />
        </nav>
      </footer>

      <Sheet item={sheet} onClose={closeSheet} />
      {palette && <Palette onClose={() => setPalette(false)} commands={commands} />}
      <div className={s.toast} data-show={toast ? true : undefined} role="status">{toast}</div>
    </div>
  );
}
