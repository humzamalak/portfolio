"use client";

// Version 7, "Swiss poster": International Typographic Style. Strict 12-column grid,
// red/black/white, huge numerals, flush-left type. Toggle the grid overlay to see the structure.
import "@fontsource-variable/inter";
import Link from "next/link";
import { useState } from "react";
import type { HomeData } from "@/data/home";
import { ContactForm } from "./contact-form";
import { monthYear, useCountUp, useInView, usePageBackground } from "./hooks";
import { Duration, Expand, Footer, WorkLink } from "./shared";
import s from "./v7-swiss.module.css";

function Num({ m }: { m: HomeData["metrics"][number] }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const v = useCountUp(m.value, inView, 1000);
  return (
    <div ref={ref} className={s.num}>
      <strong>{v.toLocaleString("en-GB", { minimumFractionDigits: m.decimals, maximumFractionDigits: m.decimals })}<span>{m.suffix}</span></strong>
      <p>{m.label}</p><small>{m.source}</small>
    </div>
  );
}

export default function Swiss({ data }: { data: HomeData }) {
  usePageBackground("#ffffff");
  const [grid, setGrid] = useState(false);
  const [first, ...rest] = data.name.split(" ");
  return (
    <div className={s.root} data-grid={grid || undefined}>
      <div className={s.overlay} aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
      <header className={s.header}>
        <Link href="/" className={s.mark}>HM</Link>
        <nav aria-label="Main"><a href="#work">Work</a><a href="#experience">Experience</a><a href="#contact">Contact</a></nav>
        <button type="button" className={s.gridBtn} aria-pressed={grid} onClick={() => setGrid(g => !g)}>Grid</button>
      </header>
      <main>
        <section className={s.hero} aria-labelledby="sw-title">
          <p className={s.k1}>{data.role}</p>
          <p className={s.k2}>{data.place}</p>
          <h1 id="sw-title" className={s.name}><span>{first}</span><span>{rest.join(" ")}</span></h1>
          <div className={s.red} aria-hidden="true" />
          <p className={s.lede}>{data.intro}</p>
          <ul className={s.now}>{data.now.map(n => <li key={n}>{n}</li>)}</ul>
          <p className={s.goal}>{data.goal}</p>
        </section>

        <section className={s.nums} aria-label="Measured outcomes">{data.metrics.map(m => <Num key={m.label} m={m} />)}</section>

        <section id="work" className={s.section} aria-labelledby="sw-work">
          <h2 id="sw-work" className={s.h2}><span>01</span>Work</h2>
          <ol className={s.index}>
            {data.work.map((w, i) => (
              <li key={w.title + i}>
                <Expand className={s.item} buttonClassName={s.itemHead} panelClassName={s.itemPanel} disabled={!w.lesson && !w.problem && !w.description} summary={<>
                  <span className={s.itemN}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={s.itemT}>{w.title}</span>
                  <span className={s.itemC}>{w.category}</span>
                </>}>
                  <div className={s.itemBody}>
                    {w.description && <p>{w.description}</p>}
                    {w.lesson && <p><b>What went wrong.</b> {w.lesson.title}. {w.lesson.body}</p>}
                    <p className={s.itemTags}>{w.tags.join(" / ")}</p>
                    <WorkLink item={w} className={s.link} />
                  </div>
                </Expand>
              </li>
            ))}
          </ol>
          <Link className={s.link} href="/projects/">All projects and repos →</Link>
        </section>

        <section id="experience" className={s.section} aria-labelledby="sw-exp">
          <h2 id="sw-exp" className={s.h2}><span>02</span>Experience</h2>
          <ol className={s.roles}>
            {data.roles.map(r => (
              <li key={r.id}>
                <p className={s.rDate}>{monthYear(r.start)} – {r.end ? monthYear(r.end) : "now"}<br /><b><Duration start={r.start} end={r.end} /></b></p>
                <div className={s.rMain}><h3>{r.role}</h3><p className={s.rCo}>{r.company}</p><p>{r.summary}</p></div>
              </li>
            ))}
          </ol>
          <div className={s.caps}>{data.capabilities.map((c, i) => <div key={c.title}><span>{String.fromCharCode(65 + i)}</span><h3>{c.title}</h3><p>{c.body}</p></div>)}</div>
          <p className={s.edu}>{data.education.join(" — ")}</p>
        </section>

        <section id="contact" className={`${s.section} ${s.contact}`} aria-labelledby="sw-c">
          <h2 id="sw-c" className={s.h2}><span>03</span>Contact</h2>
          <div className={s.contactGrid}>
            <p className={s.contactLede}>Tell me where the friction is. I&apos;ll reply with a clear next step, not a sales funnel. <a className={s.link} href={`mailto:${data.email}`}>{data.email}</a></p>
            <ContactForm email={data.email} submit="Send →" labels={{ message: "What are you working on?" }} classes={{ form: s.form, field: s.field, label: s.label, input: s.input, error: s.error, button: s.btn, alert: s.error }} />
          </div>
        </section>
      </main>
      <Footer data={data} className={s.footer} />
    </div>
  );
}
