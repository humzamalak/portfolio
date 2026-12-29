"use client";

// Home page, "Runbook": the page reads like a well-kept operations document.
// Editorial serif headlines, a sticky index with scroll-spy, footnotes, expandable procedures.
// Fonts and colour tokens come from app/layout.tsx and globals.css (light and dark).
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { HomeData } from "@/data/home";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { ContactForm } from "./contact-form";
import { useRoleDuration, monthYear, roleMonths, useCountUp, useInView, useNow, ukTime } from "./hooks";
import s from "./v1-runbook.module.css";

const SECTIONS = [
  { id: "summary", label: "Summary" },
  { id: "principle", label: "Operating principle" },
  { id: "work", label: "Procedures" },
  { id: "outcomes", label: "Measured outcomes" },
  { id: "experience", label: "Change log" },
  { id: "contact", label: "Escalation" },
];

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let current = ids[0];
      for (const id of ids) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= line) current = id; }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = ids[ids.length - 1];
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [ids]);
  return active;
}

function Footnote({ n, children }: { n: number; children: React.ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, [open]);
  // A tap fires mouseenter and focus (both open) before click, so a plain toggle closed the
  // tooltip on the first tap. Decide from the state at pointerdown instead. A mouse click
  // never closes it (hover already opened it); Esc, a click outside or leaving closes it.
  const openAtDown = useRef<boolean | null>(null);
  const pointerDown = (event: React.PointerEvent) => { openAtDown.current = event.pointerType === "mouse" ? false : open; };
  const click = () => { const was = openAtDown.current ?? open; openAtDown.current = null; setOpen(!was); };
  // Keep the tooltip inside the screen: near an edge it shifts sideways instead of overflowing.
  const tip = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const fit = () => {
      const el = tip.current;
      if (!el) return;
      el.style.setProperty("--shift", "0px");
      const r = el.getBoundingClientRect();
      const W = document.documentElement.clientWidth, pad = 12;
      const shift = r.left < pad ? pad - r.left : r.right > W - pad ? W - pad - r.right : 0;
      el.style.setProperty("--shift", `${Math.round(shift)}px`);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return (
    <span ref={ref} className={s.fn} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" className={s.fnMark} aria-expanded={open} aria-describedby={id} onPointerDown={pointerDown} onClick={click} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>{n}</button>
      <span ref={tip} role="tooltip" id={id} className={s.fnBody} data-open={open || undefined}>{children}</span>
    </span>
  );
}

function Reveal({ children, className = "", as: Tag = "div", delay = 0, id }: { children: React.ReactNode; className?: string; as?: "div" | "section" | "li"; delay?: number; id?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.15);
  return <Tag ref={ref as never} id={id} className={`${s.reveal} ${className}`} data-in={inView || undefined} style={{ transitionDelay: inView ? `${delay}ms` : undefined }}>{children}</Tag>;
}

function Metric({ m, start }: { m: HomeData["metrics"][number]; start: boolean }) {
  const value = useCountUp(m.value, start);
  return (
    <div className={s.metric}>
      <strong><b className={s.screenOnly}>{value.toLocaleString("en-GB", { minimumFractionDigits: m.decimals, maximumFractionDigits: m.decimals })}</b><b className={s.printOnly}>{m.value.toLocaleString("en-GB", { minimumFractionDigits: m.decimals, maximumFractionDigits: m.decimals })}</b><span>{m.suffix}</span></strong>
      <p>{m.label}</p>
      <small>{m.source}</small>
    </div>
  );
}

// Details open on hover with a mouse; a click pins them open (and is the only way on touch).
// Short delays stop rows flickering open while the pointer just passes over them.
function useHoverOpen() {
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const fine = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const open = hover || pinned;
  return {
    open,
    toggle: () => { clearTimeout(timer.current); if (open) { setPinned(false); setHover(false); } else setPinned(true); },
    hoverProps: {
      onMouseEnter: () => { if (!fine()) return; clearTimeout(timer.current); timer.current = setTimeout(() => setHover(true), 150); },
      onMouseLeave: () => { clearTimeout(timer.current); timer.current = setTimeout(() => setHover(false), 200); },
    },
  };
}

function Procedure({ item, index }: { item: HomeData["work"][number]; index: number }) {
  const { open, toggle, hoverProps } = useHoverOpen();
  const panel = useId();
  const hasDetail = !!(item.lesson || item.problem);
  return (
    <li id={`work-${index + 1}`} className={s.proc} data-open={open || undefined} {...(hasDetail ? hoverProps : {})}>
      <button type="button" className={s.procHead} aria-expanded={hasDetail ? open : undefined} aria-controls={hasDetail ? panel : undefined} onClick={() => hasDetail && toggle()} disabled={!hasDetail} tabIndex={hasDetail ? 0 : -1}>
        <span className={s.procNum}>P-{String(index + 1).padStart(2, "0")}</span>
        <span className={s.procMain}>
          <span className={s.procCat}>{item.category}</span>
          <span className={s.procTitle}>{item.title}</span>
          {item.description && <span className={s.procDesc}>{item.description}</span>}
        </span>
        {hasDetail && <span className={s.procToggle} aria-hidden="true" />}
      </button>
      <div className={s.procPanel} id={panel} role="region" aria-label={`${item.title}: details`} inert={!open || undefined}>
        <div className={s.procPanelInner}>
          {item.problem && <div><h4>Problem</h4><p>{item.problem}</p></div>}
          {item.lesson && <div><h4>What went wrong: {item.lesson.title}</h4><p>{item.lesson.body}</p></div>}
        </div>
      </div>
      <div className={s.procFoot}>
        {item.tags.length > 0 && <ul className={s.tags}>{item.tags.map(t => <li key={t}>{t}</li>)}</ul>}
        {item.external
          ? <a className={s.procLink} href={item.href} target="_blank" rel="noopener noreferrer">Source on GitHub <span aria-hidden="true">↗</span></a>
          : <Link className={s.procLink} href={item.href}>Read the case study <span aria-hidden="true">→</span></Link>}
      </div>
    </li>
  );
}

/** One toolbox row. Hover, focus or tap a skill to see the roles and projects on this page that use it. */
function ToolRow({ group, items, refs }: { group: string; items: string[]; refs: HomeData["skillRefs"] }) {
  const [active, setActive] = useState<string | null>(null);
  // The pinned chip, kept apart from `active`: focus changes `active` before click runs,
  // so a click must compare with the pinned chip, not the active one.
  const [pinned, setPinned] = useState<string | null>(null);
  const panel = useId();
  const shown = active ? refs[active] ?? [] : [];
  const leave = () => { if (!pinned) setActive(null); };
  return (
    <div className={s.toolRow} onMouseLeave={leave} data-open={active || undefined}>
      <dt>{group}</dt>
      <dd>
        <span className={s.chips}>
          {items.map(item => {
            const count = refs[item]?.length ?? 0;
            return count ? (
              <button key={item} type="button" className={s.chip} aria-pressed={active === item} aria-controls={panel}
                onMouseEnter={() => { if (!pinned) setActive(item); }}
                onFocus={() => setActive(item)}
                onClick={() => { const same = pinned === item; setPinned(same ? null : item); setActive(same ? null : item); }}>
                {item}<sup>{count}</sup>
              </button>
            ) : <span key={item} className={s.chip} data-static>{item}</span>;
          })}
        </span>
        <span className={s.refPanel} id={panel} aria-live="polite">
          <span>
            {active && <>
              <span className={s.refLabel}>{active} is used in</span>
              {shown.map(ref => <a key={ref.href} className={s.ref} href={ref.href} onClick={() => { setPinned(null); setActive(null); }}><b>{ref.label}</b><small>{ref.detail}</small><i aria-hidden="true">→</i></a>)}
            </>}
          </span>
        </span>
      </dd>
    </div>
  );
}

function Role({ role, longest, shown }: { role: HomeData["roles"][number]; longest: number; shown: boolean }) {
  const { open, toggle, hoverProps } = useHoverOpen();
  const duration = useRoleDuration(role.start, role.end);
  const now = useNow(60 * 60 * 1000);
  const months = role.end ? roleMonths(role.start, role.end, new Date()) : now ? roleMonths(role.start, undefined, now) : 0;
  const panel = useId();
  return (
    <li id={`role-${role.id}`} className={s.role} data-current={!role.end || undefined} {...(role.achievements.length > 0 ? hoverProps : {})}>
      <div className={s.roleDate}>
        <span>{monthYear(role.start)} – {role.end ? monthYear(role.end) : "now"}</span>
        <small>{duration}</small>
        {/* Tenure bar: length relative to the longest role. scaleX, not width (DESIGN.md). */}
        <span className={s.tenure} aria-hidden="true"><i style={{ transform: `scaleX(${shown ? Math.max(0.04, months / longest) : 0})` }} /></span>
      </div>
      <div className={s.roleMain}>
        <h3>{role.role}</h3>
        <p className={s.roleCo}>{role.company}{role.location ? ` · ${role.location}` : ""}</p>
        <p>{role.summary}</p>
        {role.achievements.length > 0 && <>
          <button type="button" className={s.roleMore} aria-expanded={open} aria-controls={panel} onClick={toggle}>{open ? "Hide detail" : `Show detail (${role.achievements.length})`}</button>
          <div className={s.rolePanel} id={panel} data-open={open || undefined} inert={!open || undefined}>
            <ul>{role.achievements.map(a => <li key={a}>{a}</li>)}</ul>
          </div>
        </>}
      </div>
    </li>
  );
}

const IDS = SECTIONS.map(x => x.id);

export default function Runbook({ data }: { data: HomeData }) {
  const active = useActiveSection(IDS);
  const now = useNow(1000);
  const [metricsRef, metricsIn] = useInView<HTMLDivElement>(0.3);
  const [rolesRef, rolesIn] = useInView<HTMLOListElement>(0.15);
  const longest = Math.max(1, ...data.roles.map(r => roleMonths(r.start, r.end, now ?? new Date(2026, 0, 1))));
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const id = requestAnimationFrame(() => setMounted(true)); return () => cancelAnimationFrame(id); }, []);
  const activeIndex = Math.max(0, IDS.indexOf(active));
  const reviewed = now ? now.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" }) : "";

  return (
    <div className={s.root} data-mounted={mounted || undefined}>
      <SiteHeader home />

      <div className={s.layout}>
        <aside className={s.rail} aria-label="On this page">
          <p className={s.railLabel}>Contents</p>
          <ol className={s.railList} style={{ "--active": activeIndex } as React.CSSProperties}>
            <span className={s.railMarker} aria-hidden="true" />
            {SECTIONS.map((x, i) => (
              <li key={x.id}><a href={`#${x.id}`} aria-current={active === x.id ? "location" : undefined}><span>{String(i).padStart(2, "0")}</span>{x.label}</a></li>
            ))}
          </ol>
        </aside>

        <main id="main" className={s.main}>
          <section id="summary" className={s.hero} aria-labelledby="rb-title">
            <dl className={s.docMeta}>
              <div><dt>Owner</dt><dd>{data.name}</dd></div>
              <div><dt>Role</dt><dd>{data.role}</dd></div>
              <div><dt>Status</dt><dd><i className={s.live} aria-hidden="true" />Active · at LSE</dd></div>
              <div><dt>Open to</dt><dd>Forward deployed roles</dd></div>
              <div><dt>Local time</dt><dd className={s.tnum}>{ukTime(now)} UK</dd></div>
              <div><dt>Last reviewed</dt><dd>{reviewed || "—"}</dd></div>
            </dl>
            <h1 id="rb-title" className={s.title}>
              {["I", "build", "it"].map((w, i) => <span key={w + i} className={s.word} style={{ transitionDelay: `${i * 40}ms` }}>{w} </span>)}
              <span className={s.word} style={{ transitionDelay: "120ms" }}><em className={s.scribble}>with<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M3 14 C 40 4, 80 18, 120 9 S 180 6, 197 11" pathLength="1" /></svg></em> </span>
              {["you,", "then", "make", "it"].map((w, i) => <span key={w + i} className={s.word} style={{ transitionDelay: `${160 + i * 40}ms` }}>{w} </span>)}
              <span className={s.word} style={{ transitionDelay: "320ms" }}>boring.</span>
            </h1>
            <p className={s.lede}>
              I&apos;m Humza. I work alongside the people who use what I build, find the real problem, and ship it in their environment. Today that&apos;s researchers at LSE, where I run their HPC and research cloud<Footnote n={1}>Leading the decommissioning of LSE&apos;s legacy HPC platform, Fabian (a £400k/year saving), helping configure a new NVIDIA H200 GPU cluster and building its Open OnDemand portal for 1,000 users, running the RONIN research platform on AWS for 25 projects, and securing a Trusted Research Environment for NHS data.</Footnote>. Before that, four years shipping AWS and Kubernetes platforms for consulting clients and product teams<Footnote n={2}>PA Consulting: SC cleared, on a Home Office programme, with customer-facing apps for 10,000+ concurrent users at 99.9% uptime. Enterprise Architecture Solutions: a legacy monolith moved to Kubernetes, with deployment time cut by 60%.</Footnote>.
            </p>
            <div className={s.heroActions}>
              <a className={s.btn} href="#work">Read the procedures <span aria-hidden="true">↓</span></a>
            </div>
            <div className={s.now}>
              <p className={s.kicker}>Current work</p>
              <ul>{data.now.map(n => <li key={n}>{n}</li>)}</ul>
              <p className={s.kicker} style={{ marginTop: 24 }}>Next</p>
              <p className={s.goal}>{data.goal}</p>
            </div>
          </section>

          <Reveal as="section" id="principle" className={s.section}>
            <p className={s.kicker}>01 · Operating principle</p>
            <h2 className={s.h2}>Good infrastructure should feel <em>unremarkable</em>.</h2>
            <p className={s.body}>When the people who depend on a system can stop thinking about it, they get their attention back for their own work. I get close to them, find the real problem, and build the layers in between: compute, delivery, runtime, and the feedback loop that keeps them healthy.</p>
            <ol className={s.caps}>
              {data.capabilities.map((c, i) => <li key={c.title}><span>{String(i + 1).padStart(2, "0")}</span><h3>{c.title}</h3><p>{c.body}</p></li>)}
            </ol>
            {data.stack.length > 0 && <>
              <p className={s.kicker} style={{ marginTop: 40 }}>Toolbox</p>
              <dl className={s.toolbox}>
                {data.stack.map(g => <ToolRow key={g.group} group={g.group} items={g.items} refs={data.skillRefs} />)}
              </dl>
            </>}
          </Reveal>

          <section id="work" className={s.section} aria-labelledby="rb-proc">
            <p className={s.kicker}>02 · Procedures</p>
            <h2 id="rb-proc" className={s.h2}>Selected work, with what <em>broke</em>.</h2>
            <p className={s.body}>Each one opens to the problem and the failure I learned from. The case studies have the full detail.</p>
            <ol className={s.procs}>{data.work.map((w, i) => <Procedure key={w.title + i} item={w} index={i} />)}</ol>
            <Link className={s.link} href="/projects/">All projects and repos →</Link>
          </section>

          <section id="outcomes" className={s.section} aria-labelledby="rb-out">
            <p className={s.kicker}>03 · Measured outcomes</p>
            <h2 id="rb-out" className={s.h2}>Numbers, with their <em>source</em>.</h2>
            <div ref={metricsRef} className={s.metrics}>{data.metrics.map(m => <Metric key={m.label} m={m} start={metricsIn} />)}</div>
          </section>

          <section id="experience" className={s.section} aria-labelledby="rb-log">
            <p className={s.kicker}>04 · Change log</p>
            <h2 id="rb-log" className={s.h2}>Where I have <em>worked</em>.</h2>
            <ol ref={rolesRef} className={s.roles}>{data.roles.map(r => <Role key={r.id} role={r} longest={longest} shown={rolesIn} />)}</ol>
            <div className={s.edu}><p className={s.kicker}>Education</p><ul>{data.education.map(e => <li key={e}>{e}</li>)}</ul></div>
          </section>

          <section id="contact" className={`${s.section} ${s.contact}`} aria-labelledby="rb-esc">
            <p className={s.kicker}>05 · Escalation</p>
            <h2 id="rb-esc" className={s.h2}>Need an engineer <em>in the room</em>?</h2>
            <p className={s.body}>I&apos;m looking for forward deployed engineering roles: close to customers, hands on the code. Tell me about the team, the role or the problem, and I&apos;ll reply with a clear next step.</p>
            <ContactForm email={data.email} submit={<>Send message <span aria-hidden="true">→</span></>} placeholders={{ name: "Your name", email: "you@company.com", message: "A role, a customer problem, a stubborn system..." }} labels={{ message: "What are you working on?" }} classes={{ form: s.form, field: s.field, label: s.label, input: s.input, error: s.error, button: s.btn, alert: s.alert }} />
          </section>
        </main>
      </div>

      <SiteFooter print />
    </div>
  );
}
