"use client";

// Version 8, "Pipeline": the page is a CI/CD run. Each stage holds real content (skills, numbers,
// projects, current work). Press Run to watch the jobs go green; open any job for its log.
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { HomeData } from "@/data/home";
import { ContactForm } from "./contact-form";
import { monthYear, usePageBackground, useReducedMotion } from "./hooks";
import { Duration, Footer, WorkLink } from "./shared";
import s from "./v8-pipeline.module.css";

type Job = { id: string; name: string; log: string[] };
type Stage = { name: string; jobs: Job[] };
type Status = "queued" | "running" | "passed";

function buildStages(data: HomeData): Stage[] {
  return [
    { name: "checkout", jobs: [{ id: "who", name: "whoami", log: [`${data.name}`, data.role, data.place] }] },
    { name: "build", jobs: data.stack.slice(0, 4).map((g, i) => ({ id: `b${i}`, name: g.group.toLowerCase().replace(/\W+/g, "-"), log: g.items.map(x => `+ ${x}`) })) },
    { name: "test", jobs: data.metrics.map((m, i) => ({ id: `t${i}`, name: `assert-${i + 1}`, log: [`${m.label}: ${m.value}${m.suffix}`, `source: ${m.source}`, "PASS"] })) },
    { name: "deploy", jobs: data.work.map((w, i) => ({ id: `d${i}`, name: w.title.split(/[ ,]/).slice(0, 2).join("-").toLowerCase(), log: [w.title, ...(w.lesson ? [`warning: ${w.lesson.title}`] : []), "deployed"] })) },
    { name: "monitor", jobs: [{ id: "now", name: "lse-production", log: data.now.map(n => `● ${n}`) }] },
  ];
}

export default function Pipeline({ data }: { data: HomeData }) {
  usePageBackground("#f3f3f1");
  const reduced = useReducedMotion();
  const stages = useMemo(() => buildStages(data), [data]);
  const all = useMemo(() => stages.flatMap(st => st.jobs), [stages]);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [open, setOpen] = useState<string>("who");
  const [runs, setRuns] = useState(0);
  const timers = useRef<number[]>([]);

  const run = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setRuns(r => r + 1);
    if (reduced) { setStatus(Object.fromEntries(all.map(j => [j.id, "passed" as Status]))); return; }
    setStatus(Object.fromEntries(all.map(j => [j.id, "queued" as Status])));
    let t = 150;
    stages.forEach(st => {
      timers.current.push(window.setTimeout(() => setStatus(p => ({ ...p, ...Object.fromEntries(st.jobs.map(j => [j.id, "running" as Status])) })), t));
      st.jobs.forEach((j, i) => timers.current.push(window.setTimeout(() => setStatus(p => ({ ...p, [j.id]: "passed" })), t + 450 + i * 120)));
      t += 450 + st.jobs.length * 120 + 100;
    });
  }, [all, stages, reduced]);

  useEffect(() => {
    const id = window.setTimeout(run, 500);
    return () => { window.clearTimeout(id); timers.current.forEach(clearTimeout); };
  }, [run]);

  const passed = all.filter(j => status[j.id] === "passed").length;
  const done = passed === all.length && runs > 0;
  const job = all.find(j => j.id === open);

  return (
    <div className={s.root}>
      <header className={s.header}>
        <Link href="/" className={s.brand}>humza<span>/pipelines</span></Link>
        <nav aria-label="Main"><a href="#work">Deploys</a><a href="#experience">History</a><a className={s.cta} href="#contact">Trigger</a></nav>
      </header>
      <main className={s.main}>
        <section className={s.hero} aria-labelledby="p-title">
          <p className={s.kicker}>{data.role} · {data.place}</p>
          <h1 id="p-title" className={s.h1}>Every change, <span>through the pipeline.</span></h1>
          <p className={s.lede}>{data.intro}</p>
        </section>

        <section className={s.runCard} aria-label="Pipeline run">
          <div className={s.runHead}>
            <span className={s.runState} data-done={done || undefined}>{done ? "passed" : runs ? "running" : "idle"}</span>
            <span className={s.runTitle}>#{1000 + runs} · main · {passed}/{all.length} jobs</span>
            <button type="button" className={s.runBtn} onClick={run}>{done ? "Run again" : "Run pipeline"}</button>
          </div>
          <div className={s.stages}>
            {stages.map((st, si) => (
              <div key={st.name} className={s.stage}>
                <p className={s.stageName}>{si + 1}. {st.name}</p>
                <ul>
                  {st.jobs.map(j => (
                    <li key={j.id}><button type="button" className={s.job} data-s={status[j.id] ?? "idle"} aria-pressed={open === j.id} onClick={() => setOpen(j.id)}><i aria-hidden="true" /><span>{j.name}</span></button></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className={s.log} aria-live="polite">
            <p className={s.logHead}>$ job {job?.name}</p>
            {job?.log.map((l, i) => <p key={i} className={l.startsWith("warning") ? s.warn : l === "PASS" || l === "deployed" ? s.ok : undefined}>{l}</p>)}
            {job && <p className={s.ok}>{status[job.id] === "passed" ? "Job succeeded" : status[job.id] === "running" ? "Running…" : "Waiting"}</p>}
          </div>
        </section>

        <p className={s.goal}><b>Next stage:</b> {data.goal}</p>

        <section id="work" className={s.section} aria-labelledby="p-work">
          <h2 id="p-work" className={s.h2}>Deploys</h2>
          <div className={s.deploys}>
            {data.work.map((w, i) => (
              <article key={w.title + i} className={s.deploy}>
                <p className={s.env}><i aria-hidden="true" /> {w.category}</p>
                <h3>{w.title}</h3>
                {w.description && <p className={s.desc}>{w.description}</p>}
                {w.lesson && <p className={s.warnBox}><b>Warning seen:</b> {w.lesson.title}</p>}
                <div className={s.deployFoot}><span>{w.tags.slice(0, 4).join(" · ")}</span><WorkLink item={w} className={s.link} /></div>
              </article>
            ))}
          </div>
          <Link className={s.link} href="/projects/">All projects and repos →</Link>
        </section>

        <section id="experience" className={s.section} aria-labelledby="p-hist">
          <h2 id="p-hist" className={s.h2}>Run history</h2>
          <ol className={s.history}>
            {data.roles.map((r, i) => (
              <li key={r.id}>
                <span className={s.runState} data-done={!!r.end || undefined} data-live={!r.end || undefined}>{r.end ? "passed" : "running"}</span>
                <div className={s.hMain}><b>#{data.roles.length - i} {r.role}</b><span>{r.company}{r.location ? ` · ${r.location}` : ""}</span><p>{r.summary}</p></div>
                <div className={s.hTime}><span>{monthYear(r.start)} – {r.end ? monthYear(r.end) : "now"}</span><b><Duration start={r.start} end={r.end} /></b></div>
              </li>
            ))}
          </ol>
          <p className={s.desc}>{data.education.join(" · ")}</p>
        </section>

        <section id="contact" className={s.section} aria-labelledby="p-c">
          <h2 id="p-c" className={s.h2}>Trigger a run</h2>
          <div className={s.contact}>
            <p className={s.desc}>Tell me where the friction is. I&apos;ll reply with a clear next step. Or email <a className={s.link} href={`mailto:${data.email}`}>{data.email}</a>.</p>
            <ContactForm email={data.email} submit="▶ Trigger" sending="Running…" labels={{ message: "What are you working on?" }} placeholders={{ name: "Your name", email: "you@company.com", message: "A migration, a platform, a stubborn incident..." }} classes={{ form: s.form, field: s.field, label: s.label, input: s.input, error: s.error, button: s.runBtn, alert: s.error }} />
          </div>
        </section>
      </main>
      <Footer data={data} className={s.footer} />
    </div>
  );
}
