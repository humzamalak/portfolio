"use client";

// Version 5, "Blueprint": the page is an engineering drawing. Hero = a live system diagram of
// what Humza runs (hover a node to trace its links); each project is a drawing sheet with its real architecture flow.
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/jetbrains-mono";
import Link from "next/link";
import { Fragment, useState } from "react";
import type { HomeData } from "@/data/home";
import { ContactForm } from "./contact-form";
import { monthYear, usePageBackground } from "./hooks";
import { Duration, Footer, WorkLink } from "./shared";
import s from "./v5-blueprint.module.css";

type Node = { id: string; label: string; note: string; x: number; y: number };
const NODES: Node[] = [
  { id: "res", label: "Researchers", note: "LSE research groups. They bring the code; I make it run.", x: 8, y: 50 },
  { id: "hpc", label: "New HPC system", note: "Being built end to end: design, provisioning, configuration, testing, rollout.", x: 42, y: 16 },
  { id: "fab", label: "Fabian", note: "LSE's cloud-based HPC service: capacity, software environments, job debugging.", x: 42, y: 50 },
  { id: "ron", label: "RONIN on AWS", note: "On-demand machines and clusters per research group, within project budgets.", x: 42, y: 84 },
  { id: "iac", label: "Python + IaC", note: "Provisioning and maintenance automated, so environments are reproducible.", x: 78, y: 32 },
  { id: "obs", label: "Observability", note: "Prometheus, Grafana, ELK: the signal that keeps it healthy.", x: 78, y: 68 },
];
const EDGES: [string, string][] = [["res", "hpc"], ["res", "fab"], ["res", "ron"], ["hpc", "iac"], ["fab", "iac"], ["ron", "iac"], ["fab", "obs"], ["ron", "obs"], ["hpc", "obs"]];

function Diagram() {
  const [hot, setHot] = useState<string | null>(null);
  const node = (id: string) => NODES.find(n => n.id === id)!;
  const lit = (a: string, b: string) => hot === a || hot === b;
  const active = NODES.find(n => n.id === hot);
  return (
    <figure className={s.diagram} onMouseLeave={() => setHot(null)}>
      <div className={s.canvas}>
      <svg className={s.wires} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {EDGES.map(([a, b]) => {
          const p = node(a), q = node(b), mx = (p.x + q.x) / 2;
          return <path key={a + b} d={`M ${p.x} ${p.y} C ${mx} ${p.y}, ${mx} ${q.y}, ${q.x} ${q.y}`} className={s.wire} data-lit={lit(a, b) || undefined} vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
      {NODES.map(n => (
        <button key={n.id} type="button" className={s.node} data-lit={hot === n.id || undefined} data-dim={!!hot && hot !== n.id && !EDGES.some(([a, b]) => (a === hot && b === n.id) || (b === hot && a === n.id)) || undefined} style={{ left: `${n.x}%`, top: `${n.y}%` }} onMouseEnter={() => setHot(n.id)} onFocus={() => setHot(n.id)} onBlur={() => setHot(null)} onClick={() => setHot(h => (h === n.id ? null : n.id))}>
          {n.label}
        </button>
      ))}
      </div>
      <figcaption className={s.caption} aria-live="polite">{active ? <><b>{active.label}.</b> {active.note}</> : "FIG. 1 · What I run at LSE. Hover or tap a block to trace it."}</figcaption>
    </figure>
  );
}

export default function Blueprint({ data }: { data: HomeData }) {
  usePageBackground("#0d3b8c");
  return (
    <div className={s.root}>
      <header className={s.header}>
        <Link href="/" className={s.brand}>HM<span>/ DWG-001</span></Link>
        <nav aria-label="Main"><a href="#work">Sheets</a><a href="#experience">Revisions</a><a className={s.cta} href="#contact">Request change</a></nav>
      </header>
      <main>
        <section className={s.hero} aria-labelledby="bp-title">
          <div className={s.heroText}>
            <p className={s.kicker}>{data.role} · {data.place}</p>
            <h1 id="bp-title" className={s.h1}>{data.name}</h1>
            <p className={s.lede}>{data.intro}</p>
            <p className={s.note}><span>NOTE 1</span> {data.goal}</p>
          </div>
          <Diagram />
        </section>

        <section className={s.specs} aria-label="Measured outcomes">
          {data.metrics.map((m, i) => (
            <div key={m.label}><span className={s.tag}>SPEC {String.fromCharCode(65 + i)}</span><strong>{m.value.toLocaleString("en-GB", { minimumFractionDigits: m.decimals, maximumFractionDigits: m.decimals })}{m.suffix}</strong><p>{m.label}</p><small>{m.source}</small></div>
          ))}
        </section>

        <section id="work" className={s.section} aria-labelledby="bp-work">
          <h2 id="bp-work" className={s.h2}>Drawing sheets</h2>
          <div className={s.sheets}>
            {data.work.map((w, i) => (
              <article key={w.title + i} className={s.sheet}>
                <div className={s.sheetBody}>
                  <h3>{w.title}</h3>
                  {w.description && <p>{w.description}</p>}
                  {w.flow && w.flow.length > 0 && (
                    <ol className={s.flow} aria-label="Architecture, left to right">
                      {w.flow.map((st, j) => (
                        <Fragment key={st.label}>
                          {j > 0 && <li className={s.arrow} aria-hidden="true">→</li>}
                          <li className={s.stage}><b>{st.label}</b>{st.items.slice(0, 3).map(it => <span key={it}>{it}</span>)}</li>
                        </Fragment>
                      ))}
                    </ol>
                  )}
                  {w.lesson && <p className={s.lesson}><span>NOTE</span> {w.lesson.title}</p>}
                </div>
                <dl className={s.titleBlock}>
                  <div><dt>DWG</dt><dd>{String(i + 1).padStart(3, "0")}</dd></div>
                  <div><dt>Type</dt><dd>{w.category}</dd></div>
                  <div className={s.tbWide}><dt>Parts</dt><dd>{w.tags.join(", ") || "—"}</dd></div>
                  <div><dt>Open</dt><dd><WorkLink item={w} className={s.link} gh="GitHub ↗" cs="Sheet →" /></dd></div>
                </dl>
              </article>
            ))}
          </div>
          <Link className={s.link} href="/projects/">All projects and repos →</Link>
        </section>

        <section id="experience" className={s.section} aria-labelledby="bp-rev">
          <h2 id="bp-rev" className={s.h2}>Revision history</h2>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead><tr><th>Rev</th><th>Role</th><th>Company</th><th>Dates</th><th>Length</th></tr></thead>
              <tbody>
                {data.roles.map((r, i) => (
                  <tr key={r.id}>
                    <td>{String.fromCharCode(65 + data.roles.length - 1 - i)}</td>
                    <td><b>{r.role}</b><span className={s.rowSum}>{r.summary}</span></td>
                    <td>{r.company}</td>
                    <td className={s.nowrap}>{monthYear(r.start)} – {r.end ? monthYear(r.end) : "now"}</td>
                    <td className={s.nowrap}><Duration start={r.start} end={r.end} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={s.caps}>{data.capabilities.map(c => <div key={c.title}><h3>{c.title}</h3><p>{c.body}</p></div>)}</div>
          <p className={s.small}>{data.education.join(" · ")}</p>
        </section>

        <section id="contact" className={s.section} aria-labelledby="bp-c">
          <h2 id="bp-c" className={s.h2}>Request for change</h2>
          <p className={s.lede}>Tell me where the friction is. I&apos;ll reply with a clear next step. Or email <a className={s.link} href={`mailto:${data.email}`}>{data.email}</a>.</p>
          <ContactForm email={data.email} submit="Submit RFC" labels={{ message: "What are you working on?" }} placeholders={{ name: "Your name", email: "you@company.com", message: "A migration, a platform, a stubborn incident..." }} classes={{ form: s.form, field: s.field, label: s.label, input: s.input, error: s.error, button: s.btn, alert: s.error }} />
        </section>
      </main>
      <Footer data={data} className={s.footer} />
    </div>
  );
}
