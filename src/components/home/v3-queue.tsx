"use client";

// Version 3, "Job queue": the page is an HPC cluster. A live node map you can submit jobs to,
// work as an `squeue` that runs as you scroll, experience as `sacct`, contact as an sbatch script.
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/jetbrains-mono";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { HomeData } from "@/data/home";
import { CookieSettingsButton } from "@/components/consent";
import { ContactForm } from "./contact-form";
import { useRoleDuration, monthYear, useCountUp, useInView, usePageBackground, useReducedMotion } from "./hooks";
import s from "./v3-queue.module.css";

const COLS = 16, ROWS = 6, NODES = COLS * ROWS;
type Job = { id: number; nodes: number[]; left: number; mine: boolean };
type LogLine = { id: number; text: string };

function useCluster(active: boolean) {
  const reduced = useReducedMotion();
  const [owner, setOwner] = useState<number[]>(() => Array(NODES).fill(0));
  const [log, setLog] = useState<LogLine[]>([]);
  const jobs = useRef<Job[]>([]);
  const nextId = useRef(48120);
  const [mine, setMine] = useState(0);

  useEffect(() => {
    const id = window.setTimeout(() => { try { setMine(Number(localStorage.getItem("hm-jobs")) || 0); } catch {} }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const place = (size: number, isMine: boolean, map: number[]) => {
    const free = map.map((o, i) => (o === 0 ? i : -1)).filter(i => i >= 0);
    if (free.length < size) return null;
    const startAt = free[Math.floor(Math.random() * (free.length - size + 1))];
    const picked = free.filter(i => i >= startAt).slice(0, size);
    const job: Job = { id: nextId.current++, nodes: picked, left: isMine ? 3 : 2 + Math.floor(Math.random() * 6), mine: isMine };
    picked.forEach(i => { map[i] = job.id; });
    jobs.current.push(job);
    return job;
  };

  const push = (text: string) => setLog(l => [...l.slice(-4), { id: Date.now() + Math.random(), text }]);

  const map = useRef<number[]>(Array(NODES).fill(0));
  const [mineIds, setMineIds] = useState<Set<number>>(() => new Set());
  const commit = () => { setOwner([...map.current]); setMineIds(new Set(jobs.current.filter(j => j.mine).map(j => j.id))); };

  useEffect(() => {
    if (!active || reduced) return;
    const tick = () => {
      for (const job of jobs.current) {
        job.left -= 1;
        if (job.left <= 0) {
          job.nodes.forEach(i => { if (map.current[i] === job.id) map.current[i] = 0; });
          if (job.mine) push(`job ${job.id} COMPLETED on ${job.nodes.length} nodes ✓`);
        }
      }
      jobs.current = jobs.current.filter(j => j.left > 0);
      const used = map.current.filter(Boolean).length;
      if (used < NODES * 0.62 && Math.random() < 0.7) place(2 + Math.floor(Math.random() * 9), false, map.current);
      commit();
    };
    const id = window.setInterval(tick, 700);
    return () => window.clearInterval(id);
  }, [active, reduced]);

  const submit = () => {
    const size = 6 + Math.floor(Math.random() * 7);
    const job = place(size, true, map.current);
    if (!job) { push("sbatch: error: no free nodes, try again in a second"); return; }
    push(`Submitted batch job ${job.id} (${size} nodes)`);
    if (reduced) {
      // No animation loop when motion is reduced: finish the job at once.
      jobs.current = jobs.current.filter(j => j !== job);
      job.nodes.forEach(i => { map.current[i] = 0; });
      push(`job ${job.id} COMPLETED on ${job.nodes.length} nodes ✓`);
    }
    commit();
    setMine(n => { const v = n + 1; try { localStorage.setItem("hm-jobs", String(v)); } catch {} return v; });
  };

  return { owner, log, submit, mine, mineIds };
}

function Cluster() {
  const [ref, inView] = useInView<HTMLDivElement>(0.1);
  const { owner, log, submit, mine, mineIds } = useCluster(inView);
  const used = owner.filter(Boolean).length;
  return (
    <div ref={ref} className={s.cluster}>
      <div className={s.clusterHead}>
        <span>cluster: hm-hpc · partition: portfolio</span>
        <span className={s.tnum}>{used}/{NODES} alloc · {Math.round((used / NODES) * 100)}%</span>
      </div>
      <div className={s.nodes} style={{ "--cols": COLS } as React.CSSProperties} aria-hidden="true">
        {owner.map((o, i) => <i key={i} data-state={o === 0 ? undefined : mineIds.has(o) ? "mine" : "alloc"} />)}
      </div>
      <div className={s.clusterFoot}>
        <button type="button" className={s.submit} onClick={submit}><span aria-hidden="true">$</span> sbatch hello.sh</button>
        <span className={s.mineCount}>{mine > 0 ? `you have run ${mine} job${mine === 1 ? "" : "s"}` : "submit a job to the cluster"}</span>
      </div>
      <ol className={s.log} aria-live="polite">{log.map(l => <li key={l.id}>{l.text}</li>)}</ol>
    </div>
  );
}

function QueueRow({ item, index }: { item: HomeData["work"][number]; index: number }) {
  const [ref, inView] = useInView<HTMLLIElement>(0.6);
  const [state, setState] = useState<"PD" | "R" | "CD">("PD");
  const [open, setOpen] = useState(false);
  const panel = useId();
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!inView || reduced) return;
    const run = window.setTimeout(() => setState("R"), 0);
    const done = window.setTimeout(() => setState("CD"), 1100);
    return () => { window.clearTimeout(run); window.clearTimeout(done); };
  }, [inView, reduced]);
  const shownState = reduced && inView ? "CD" : state;
  const jobId = 48000 + index * 17;
  const detail = item.problem || item.lesson;
  return (
    <li ref={ref} className={s.qrow} data-state={shownState} data-open={open || undefined}>
      <button type="button" className={s.qhead} aria-expanded={detail ? open : undefined} aria-controls={detail ? panel : undefined} onClick={() => detail && setOpen(o => !o)} disabled={!detail}>
        <span className={s.qid}>{jobId}</span>
        <span className={s.qname}>
          <b>{item.title}</b>
          <small>{item.category}</small>
        </span>
        <span className={s.qstate}><em>{shownState}</em><i aria-hidden="true" /></span>
      </button>
      <div className={s.qpanel} id={panel} inert={!open || undefined}>
        <div className={s.qout}>
          <p className={s.qcmd}>$ cat slurm-{jobId}.out</p>
          {item.description && <p>{item.description}</p>}
          {item.problem && <p><b>problem:</b> {item.problem}</p>}
          {item.lesson && <p><b className={s.warn}>error:</b> {item.lesson.title}. {item.lesson.body}</p>}
        </div>
      </div>
      <div className={s.qfoot}>
        {item.tags.length > 0 && <span className={s.qtags}>{item.tags.join(" · ")}</span>}
        {item.external ? <a href={item.href} target="_blank" rel="noopener noreferrer">source ↗</a> : <Link href={item.href}>case study →</Link>}
      </div>
    </li>
  );
}

function Acct({ role }: { role: HomeData["roles"][number] }) {
  const [open, setOpen] = useState(false);
  const duration = useRoleDuration(role.start, role.end);
  const panel = useId();
  return (
    <li className={s.acct} data-open={open || undefined}>
      <button type="button" className={s.acctHead} aria-expanded={role.achievements.length ? open : undefined} aria-controls={panel} onClick={() => setOpen(o => !o)} disabled={!role.achievements.length}>
        <span className={s.acctRole}><b>{role.role}</b><small>{role.company}</small></span>
        <span className={s.acctDates}>{monthYear(role.start)} – {role.end ? monthYear(role.end) : "now"}</span>
        <span className={s.acctElapsed}>{duration}</span>
        <span className={s.acctState} data-running={!role.end || undefined}>{role.end ? "COMPLETED" : "RUNNING"}</span>
      </button>
      <div className={s.acctPanel} id={panel} inert={!open || undefined}>
        <div>
          <p>{role.summary}</p>
          {role.achievements.length > 0 && <ul>{role.achievements.map(a => <li key={a}>{a}</li>)}</ul>}
        </div>
      </div>
    </li>
  );
}

function BigMetric({ m }: { m: HomeData["metrics"][number] }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const value = useCountUp(m.value, inView, 1100);
  return (
    <div ref={ref} className={s.big}>
      <strong className={s.tnum}>{value.toLocaleString("en-GB", { minimumFractionDigits: m.decimals, maximumFractionDigits: m.decimals })}{m.suffix}</strong>
      <p>{m.label}</p>
      <small>{m.source}</small>
    </div>
  );
}

export default function JobQueue({ data }: { data: HomeData }) {
  usePageBackground("#0b0b0b");
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const id = requestAnimationFrame(() => setMounted(true)); return () => cancelAnimationFrame(id); }, []);
  const [first, ...lastParts] = data.name.split(" ");
  const last = lastParts.join(" ");

  return (
    <div className={s.root} data-mounted={mounted || undefined}>
      <header className={s.top}>
        <Link href="/" className={s.prompt}>humza@login01<span>:~$</span></Link>
        <nav aria-label="Main">
          <a href="#work">squeue</a>
          <a href="#experience">sacct</a>
          <a className={s.topCta} href="#contact">sbatch</a>
        </nav>
      </header>

      <main>
        <section className={s.hero} aria-labelledby="q-title">
          <div className={s.heroText}>
            <p className={s.kicker}>{data.role} · {data.place}</p>
            <h1 id="q-title" className={s.name}><span>{first}</span><span>{last}</span></h1>
            <p className={s.lede}>{data.intro}</p>
            <div className={s.heroActions}>
              <a className={s.btnY} href="#work">See the queue ↓</a>
              <a className={s.linkW} href={`mailto:${data.email}`}>{data.email}</a>
            </div>
          </div>
          <Cluster />
        </section>

        <section className={s.now} aria-label="Running now">
          <p className={s.kicker}>Running now at LSE</p>
          <ul>{data.now.map(n => <li key={n}>{n}</li>)}</ul>
          <p className={s.goal}><b>PD</b> {data.goal}</p>
        </section>

        <section id="work" className={s.queue} aria-labelledby="q-queue">
          <div className={s.secHead}>
            <p className={s.cmd}>$ squeue -u humza --format=work</p>
            <h2 id="q-queue" className={s.h2}>Selected work</h2>
            <p className={s.secLede}>Jobs start as you scroll to them. Open one for its output, including what failed.</p>
          </div>
          <ol className={s.qlist}>{data.work.map((w, i) => <QueueRow key={w.title + i} item={w} index={i} />)}</ol>
          <Link className={s.more} href="/projects/">ls ~/projects → all projects and repos</Link>
        </section>

        <section className={s.metrics} aria-label="Measured outcomes">
          {data.metrics.map(m => <BigMetric key={m.label} m={m} />)}
        </section>

        <section id="experience" className={s.sacct} aria-labelledby="q-sacct">
          <div className={s.secHead}>
            <p className={s.cmd}>$ sacct -u humza --starttime=2020-11-01</p>
            <h2 id="q-sacct" className={s.h2}>Experience</h2>
          </div>
          <div className={s.acctCols} aria-hidden="true"><span>JobName / Account</span><span>Start – End</span><span>Elapsed</span><span>State</span></div>
          <ol className={s.acctList}>{data.roles.map(r => <Acct key={r.id} role={r} />)}</ol>
          <div className={s.caps}>
            {data.capabilities.map(c => <div key={c.title}><h3>{c.title}</h3><p>{c.body}</p></div>)}
          </div>
          <p className={s.edu}>{data.education.join(" · ")}</p>
        </section>

        <section id="contact" className={s.contact} aria-labelledby="q-contact">
          <div className={s.secHead}>
            <p className={s.cmd}>$ cat contact.sh</p>
            <h2 id="q-contact" className={s.h2}>Submit a job to me</h2>
            <p className={s.secLede}>Tell me where the friction is. I&apos;ll reply with a clear next step, not a sales funnel.</p>
          </div>
          <div className={s.script}>
            <p className={s.shebang}>#!/bin/bash</p>
            <ContactForm email={data.email} submit="$ sbatch contact.sh" sending="Submitting…" labels={{ name: "Your name", email: "Your email", message: "What are you working on?" }} prefixes={{ name: "#SBATCH --job-name=", email: "#SBATCH --mail-user=", message: "# " }} placeholders={{ name: "your-name", email: "you@company.com", message: "A migration, a platform, a stubborn incident..." }} classes={{ form: s.form, field: s.field, label: s.label, prefix: s.prefix, input: s.input, error: s.error, button: s.btnY, alert: s.alert }} />
          </div>
        </section>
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
    </div>
  );
}
