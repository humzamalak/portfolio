"use client";

// Version 9, "Terraform plan": the page is the plan output for "humza". Every block is a real
// part of the CV; fold blocks open or shut, then run apply to watch each resource get created.
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/inter";
import Link from "next/link";
import { ReactNode, useEffect, useRef, useState } from "react";
import type { HomeData } from "@/data/home";
import { ContactForm } from "./contact-form";
import { monthYear, usePageBackground, useReducedMotion } from "./hooks";
import { Duration, Footer, WorkLink } from "./shared";
import s from "./v9-terraform.module.css";

const id = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 32) || "x";
const q = (v: ReactNode) => <span className={s.str}>&quot;{v}&quot;</span>;

function Attr({ k, v, sign = "+" }: { k: string; v: ReactNode; sign?: string }) {
  return <div className={s.attr} data-sign={sign}><span className={s.sign}>{sign}</span><span className={s.key}>{k}</span><span className={s.eq}>=</span><span className={s.val}>{v}</span></div>;
}

function Resource({ type, name, children, sign = "+", note, sectionId, done }: { type: string; name: string; children: ReactNode; sign?: string; note?: string; sectionId?: string; done?: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <div className={s.res} data-sign={sign} id={sectionId}>
      <p className={s.comment}># {type}.{name} {note ?? "will be created"}{done && <b className={s.done}> ✓ created</b>}</p>
      <button type="button" className={s.resHead} aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <span className={s.sign}>{sign}</span> resource {q(type)} {q(name)} {"{"}{!open && <span className={s.fold}> … {"}"}</span>}
      </button>
      <div className={s.body} data-open={open || undefined} inert={!open || undefined}><div>{children}<p className={s.close}>{"    }"}</p></div></div>
    </div>
  );
}

export default function Terraform({ data }: { data: HomeData }) {
  usePageBackground("#fbfaf6");
  const reduced = useReducedMotion();
  const resources = ["humza_profile.me", ...data.roles.map(r => `humza_role.${id(r.company.split(/[ (]/)[0])}`), ...data.work.map(w => `humza_project.${id(w.title)}`)];
  const [applied, setApplied] = useState<number>(-1);
  const [log, setLog] = useState<string[]>([]);
  const timer = useRef<number | null>(null);
  const live = data.roles.filter(r => !r.end).length;

  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);

  const apply = () => {
    if (timer.current) window.clearInterval(timer.current);
    if (reduced) { setApplied(resources.length); setLog(resources.map(r => `${r}: Creation complete after 0s`)); return; }
    setApplied(0); setLog([]);
    let i = 0;
    timer.current = window.setInterval(() => {
      const r = resources[i];
      setLog(l => [...l.slice(-5), `${r}: Creating...`, `${r}: Creation complete after 0.${Math.floor(Math.random() * 9) + 1}s`]);
      i += 1; setApplied(i);
      if (i >= resources.length && timer.current) { window.clearInterval(timer.current); timer.current = null; }
    }, 260);
  };
  const isDone = (name: string) => applied > resources.indexOf(name) && resources.indexOf(name) >= 0;

  return (
    <div className={s.root}>
      <header className={s.header}>
        <Link href="/" className={s.brand}>~/humza <span>$ terraform plan</span></Link>
        <nav aria-label="Main"><a href="#work">projects</a><a href="#experience">roles</a><a className={s.cta} href="#contact">apply</a></nav>
      </header>
      <main className={s.main}>
        <p className={s.out}>Terraform used the selected providers to generate the following execution plan.<br />Resource actions are indicated with the following symbols:<br /><span className={s.plus}>  +</span> create</p>
        <p className={s.out}>Terraform will perform the following actions:</p>

        <Resource type="humza_profile" name="me" done={isDone("humza_profile.me")}>
          <h1 className={s.h1}>{data.name}</h1>
          <Attr k="role" v={q(data.role)} />
          <Attr k="location" v={q(data.place)} />
          <Attr k="summary" v={q(data.intro)} />
          <Attr k="current_work" v={<span>[{data.now.map(n => <span key={n} className={s.listItem}>{q(n)},</span>)}]</span>} />
          <Attr k="next" v={q(data.goal)} />
          {data.stack.map(g => <Attr key={g.group} k={`skills.${id(g.group)}`} v={<span>[{g.items.map(i => q(i)).reduce<ReactNode[]>((a, x, j) => (j ? [...a, ", ", x] : [x]), [])}]</span>} />)}
          {data.metrics.map((m, i) => <Attr key={m.label} k={`outcome_${i + 1}`} v={<>{q(`${m.value}${m.suffix} ${m.label}`)} <span className={s.cmt}># {m.source}</span></>} />)}
          <Attr k="education" v={<span>[{data.education.map(e => <span key={e} className={s.listItem}>{q(e)},</span>)}]</span>} />
        </Resource>

        <div id="experience" className={s.anchor} />
        {data.roles.map(r => {
          const name = id(r.company.split(/[ (]/)[0]);
          return (
            <Resource key={r.id} type="humza_role" name={name} sign={r.end ? "+" : "~"} note={r.end ? "will be created" : "is running (in-place update every day)"} done={isDone(`humza_role.${name}`)}>
              <Attr k="title" v={q(r.role)} sign={r.end ? "+" : "~"} />
              <Attr k="company" v={q(r.company)} sign={r.end ? "+" : "~"} />
              <Attr k="dates" v={<>{q(`${monthYear(r.start)} – ${r.end ? monthYear(r.end) : "now"}`)} <span className={s.cmt}># <Duration start={r.start} end={r.end} /></span></>} sign={r.end ? "+" : "~"} />
              {r.achievements.map((a, i) => <Attr key={a} k={`shipped[${i}]`} v={q(a)} sign={r.end ? "+" : "~"} />)}
            </Resource>
          );
        })}

        <div id="work" className={s.anchor} />
        {data.work.map((w, i) => (
          <Resource key={w.title + i} type="humza_project" name={id(w.title)} done={isDone(`humza_project.${id(w.title)}`)}>
            <Attr k="title" v={q(w.title)} />
            <Attr k="category" v={q(w.category)} />
            {w.description && <Attr k="description" v={q(w.description)} />}
            {w.tags.length > 0 && <Attr k="stack" v={<span>[{w.tags.map(t => q(t)).reduce<ReactNode[]>((a, x, j) => (j ? [...a, ", ", x] : [x]), [])}]</span>} />}
            {w.lesson && <Attr k="known_issue" v={<>{q(w.lesson.title)} <span className={s.cmt}># fixed</span></>} />}
            <Attr k="link" v={<WorkLink item={w} className={s.link} gh="(GitHub) ↗" cs="(case study) →" />} />
          </Resource>
        ))}
        <p className={s.out}><Link className={s.link} href="/projects/">+ more resources: all projects and repos →</Link></p>

        <p className={s.summary}>Plan: <b className={s.plus}>{resources.length - live} to add</b>, <b className={s.tilde}>{live} to change</b>, <b className={s.minus}>0 to destroy</b>.</p>

        <section className={s.applyBox} aria-label="Apply">
          <button type="button" className={s.btn} onClick={apply}>$ terraform apply</button>
          <div className={s.applyLog} aria-live="polite">{log.length ? log.map((l, i) => <p key={i + l}>{l}</p>) : <p className={s.cmt}>Press apply to create every resource.</p>}{applied >= resources.length && <p className={s.plus}>Apply complete! Resources: {resources.length} added, 0 changed, 0 destroyed.</p>}</div>
        </section>

        <section id="contact" className={s.contact} aria-labelledby="tf-c">
          <h2 id="tf-c" className={s.h2}>var.message</h2>
          <p className={s.out}>Enter a value. I&apos;ll reply with a clear next step, not a sales funnel. Or email <a className={s.link} href={`mailto:${data.email}`}>{data.email}</a>.</p>
          <ContactForm email={data.email} submit="Enter a value: yes" sending="Applying…" labels={{ name: "var.name", email: "var.email", message: "var.message" }} placeholders={{ name: "your name", email: "you@company.com", message: "A migration, a platform, a stubborn incident..." }} classes={{ form: s.form, field: s.field, label: s.label, input: s.input, error: s.error, button: s.btn, alert: s.error }} />
        </section>
      </main>
      <Footer data={data} className={s.footer} />
    </div>
  );
}
