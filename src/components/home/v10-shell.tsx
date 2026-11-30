"use client";

// Version 10, "Shell": the page is a terminal. A short boot prints the profile; type commands
// (help, whoami, ls, cat, open, contact) or press the chips. Real sections sit below for links.
import "@fontsource-variable/jetbrains-mono";
import Link from "next/link";
import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";
import type { HomeData } from "@/data/home";
import { ContactForm } from "./contact-form";
import { monthYear, usePageBackground } from "./hooks";
import { Duration, Footer, WorkLink } from "./shared";
import s from "./v10-shell.module.css";

type Line = { id: number; cmd?: string; out: ReactNode };
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "item";
const CHIPS = ["help", "whoami", "ls projects", "ls roles", "cat stack", "contact"];

export default function Shell({ data }: { data: HomeData }) {
  usePageBackground("#0d0f0e");
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const n = useRef(0);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const booted = useRef(false);

  const go = (hash: string) => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const run = (raw: string): ReactNode => {
    const [cmd, ...rest] = raw.trim().split(/\s+/);
    const arg = rest.join(" ").toLowerCase();
    switch (cmd?.toLowerCase()) {
      case "": return null;
      case "help": return <div className={s.cols}>{[["whoami", "who I am and what I do now"], ["ls projects", "list projects"], ["ls roles", "list roles"], ["cat <name>", "read a project, role, or 'stack'"], ["open <name>", "open a project page"], ["contact", "jump to the contact form"], ["clear", "clear the screen"]].map(([c, d]) => <p key={c}><b>{c}</b><span>{d}</span></p>)}</div>;
      case "whoami": return <><p className={s.big}>{data.name}</p><p>{data.role} · {data.place}</p><p className={s.dim}>{data.intro}</p>{data.now.map(x => <p key={x}><span className={s.ok}>●</span> {x}</p>)}<p className={s.dim}>{data.goal}</p></>;
      case "ls":
        if (arg.startsWith("role") || arg === "experience") return data.roles.map(r => <p key={r.id} className={s.row}><span className={s.dim}>{monthYear(r.start)} – {r.end ? monthYear(r.end) : "now"}</span><b>{slug(r.company.split(/[ (]/)[0])}</b><span>{r.role}</span></p>);
        if (arg.startsWith("proj") || arg === "" || arg === "work") return data.work.map(w => <p key={w.title} className={s.row}><span className={s.dim}>{w.category}</span><b>{slug(w.title)}</b><span>{w.tags.slice(0, 3).join(", ")}</span></p>);
        return <p className={s.err}>ls: {arg}: no such directory. Try ls projects or ls roles.</p>;
      case "cat": {
        if (!arg) return <p className={s.err}>cat: name a file. Try cat stack.</p>;
        if (arg === "stack" || arg === "skills") return data.stack.map(g => <p key={g.group}><b>{g.group}:</b> {g.items.join(", ")}</p>);
        const w = data.work.find(x => slug(x.title).startsWith(slug(arg)));
        if (w) return <><p className={s.big}>{w.title}</p><p className={s.dim}>{w.category}</p>{w.description && <p>{w.description}</p>}{w.lesson && <p><span className={s.warn}>lesson:</span> {w.lesson.title}</p>}<p><WorkLink item={w} className={s.link} gh={`open ${slug(w.title)} (GitHub) ↗`} cs={`open ${slug(w.title)} →`} /></p></>;
        const r = data.roles.find(x => slug(x.company).startsWith(slug(arg)) || x.company.toLowerCase().includes(arg) || slug(x.role).includes(slug(arg)));
        if (r) return <><p className={s.big}>{r.role}</p><p className={s.dim}>{r.company} · {monthYear(r.start)} – {r.end ? monthYear(r.end) : "now"} · <Duration start={r.start} end={r.end} /></p><p>{r.summary}</p>{r.achievements.map(a => <p key={a}>- {a}</p>)}</>;
        return <p className={s.err}>cat: {arg}: no such file. Try ls projects.</p>;
      }
      case "open": {
        const w = data.work.find(x => slug(x.title).startsWith(slug(arg)));
        if (!w) return <p className={s.err}>open: {arg || "?"}: not found.</p>;
        if (w.external) window.open(w.href, "_blank", "noopener,noreferrer"); else window.location.assign(w.href);
        return <p className={s.dim}>opening {w.href}…</p>;
      }
      case "contact": case "email": window.setTimeout(() => go("contact"), 50); return <p>Opening the form below. Or email <a className={s.link} href={`mailto:${data.email}`}>{data.email}</a>.</p>;
      case "sudo": return <p className={s.err}>Nice try. This incident has been reported.</p>;
      default: return <p className={s.err}>{cmd}: command not found. Type help.</p>;
    }
  };

  const exec = (raw: string) => {
    if (raw.trim().toLowerCase() === "clear") { setLines([]); return; }
    const out = run(raw);
    n.current += 1;
    setLines(l => [...l, { id: n.current, cmd: raw, out }]);
    if (raw.trim()) setHist(h => [...h, raw]);
    setHi(-1);
  };

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    const t = window.setTimeout(() => exec("whoami"), 120);
    return () => window.clearTimeout(t);
    // Boot once on mount; exec only reads data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { const el = screen.current; if (el) el.scrollTop = el.scrollHeight; }, [lines]);

  const submit = (e: FormEvent) => { e.preventDefault(); exec(value); setValue(""); };
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp" && hist.length) { e.preventDefault(); const i = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1); setHi(i); setValue(hist[i]); }
    if (e.key === "ArrowDown" && hi >= 0) { e.preventDefault(); const i = hi + 1; if (i >= hist.length) { setHi(-1); setValue(""); } else { setHi(i); setValue(hist[i]); } }
  };

  return (
    <div className={s.root}>
      <header className={s.header}>
        <Link href="/" className={s.brand}>humza@portfolio<span>:~$</span></Link>
        <nav aria-label="Main"><a href="#work">work</a><a href="#experience">roles</a><a className={s.cta} href="#contact">contact</a></nav>
      </header>
      <main className={s.main}>
        <section className={s.term} aria-label="Terminal">
          <div className={s.bar}><i /><i /><i /><span>humza — zsh — 80×24</span></div>
          <div className={s.screen} ref={screen} onClick={() => input.current?.focus({ preventScroll: true })}>
            <p className={s.dim}>Last login: today on ttys001 · type <b>help</b> to start</p>
            {lines.map(l => (
              <div key={l.id} className={s.entry}>
                <p className={s.prompt}><span>~ $</span> {l.cmd}</p>
                <div className={s.out}>{l.out}</div>
              </div>
            ))}
            <form onSubmit={submit} className={s.inputRow}>
              <label htmlFor="sh-in" className={s.promptLabel}>~ $</label>
              <input id="sh-in" ref={input} className={s.input} value={value} onChange={e => setValue(e.target.value)} onKeyDown={onKey} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Command" placeholder="type help" />
            </form>
          </div>
          <div className={s.chips} aria-label="Quick commands">{CHIPS.map(c => <button key={c} type="button" className={s.chip} onClick={() => exec(c)}>{c}</button>)}</div>
        </section>

        <section id="work" className={s.section} aria-labelledby="sh-w">
          <h2 id="sh-w" className={s.h2}><span>$</span> ls -l projects/</h2>
          <ul className={s.list}>
            {data.work.map((w, i) => (
              <li key={w.title + i}>
                <span className={s.perm}>drwxr-xr-x</span>
                <div className={s.item}><b>{w.title}</b>{w.description && <p>{w.description}</p>}<p className={s.dim}>{w.category} · {w.tags.slice(0, 4).join(", ")}</p></div>
                <WorkLink item={w} className={s.link} gh="GitHub ↗" cs="read →" />
              </li>
            ))}
          </ul>
          <Link className={s.link} href="/projects/">ls -a projects/ (all) →</Link>
        </section>

        <section id="experience" className={s.section} aria-labelledby="sh-e">
          <h2 id="sh-e" className={s.h2}><span>$</span> history | grep job</h2>
          <ul className={s.list}>
            {data.roles.map(r => (
              <li key={r.id}>
                <span className={s.perm}>{monthYear(r.start)}</span>
                <div className={s.item}><b>{r.role}</b><p className={s.dim}>{r.company}{r.location ? ` · ${r.location}` : ""} · {r.end ? monthYear(r.end) : "now"} · <Duration start={r.start} end={r.end} /></p><p>{r.summary}</p></div>
                <span className={r.end ? s.dim : s.ok}>{r.end ? "exit 0" : "running"}</span>
              </li>
            ))}
          </ul>
          <p className={s.dim}>{data.education.join(" · ")}</p>
        </section>

        <section id="contact" className={s.section} aria-labelledby="sh-c">
          <h2 id="sh-c" className={s.h2}><span>$</span> mail humza</h2>
          <p className={s.dim}>Tell me where the friction is. I&apos;ll reply with a clear next step. Or email <a className={s.link} href={`mailto:${data.email}`}>{data.email}</a>.</p>
          <ContactForm email={data.email} submit="send ⏎" sending="sending…" labels={{ name: "--from-name", email: "--reply-to", message: "--body" }} placeholders={{ name: "your name", email: "you@company.com", message: "A migration, a platform, a stubborn incident..." }} classes={{ form: s.form, field: s.field, label: s.label, input: s.fInput, error: s.err, button: s.btn, alert: s.err }} />
        </section>
      </main>
      <Footer data={data} className={s.footer} />
    </div>
  );
}
