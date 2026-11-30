"use client";

// Version 4, "Status page": the page is a public status page for Humza.
// Components = current work, uptime bar = every month of his career (real data), incidents = case-study failures.
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { HomeData } from "@/data/home";
import { ContactForm } from "./contact-form";
import { monthYear, useNow, usePageBackground, ukTime } from "./hooks";
import { Duration, Expand, Footer, WorkLink } from "./shared";
import s from "./v4-status.module.css";

function useCareerMonths(roles: HomeData["roles"]) {
  return useMemo(() => {
    const first = roles.reduce((m, r) => (r.start < m ? r.start : m), roles[0]?.start ?? "2020-11");
    const now = new Date();
    const out: { key: string; label: string; role?: string }[] = [];
    let y = Number(first.slice(0, 4)), m = Number(first.slice(5, 7));
    while (y < now.getFullYear() || (y === now.getFullYear() && m <= now.getMonth() + 1)) {
      const key = `${y}-${String(m).padStart(2, "0")}`;
      const role = roles.find(r => r.start.slice(0, 7) <= key && (!r.end || r.end >= key));
      out.push({ key, label: monthYear(key), role: role ? `${role.role} · ${role.company}` : undefined });
      m += 1; if (m > 12) { m = 1; y += 1; }
    }
    return out;
  }, [roles]);
}

export default function StatusPage({ data }: { data: HomeData }) {
  usePageBackground("#f7f8fa");
  const now = useNow(1000);
  const months = useCareerMonths(data.roles);
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover !== null ? months[hover] : null;
  const active = months.filter(x => x.role).length;

  return (
    <div className={s.root}>
      <header className={s.header}>
        <Link href="/" className={s.brand}><span className={s.logo} aria-hidden="true">HM</span>{data.name}<span className={s.dim}>status</span></Link>
        <nav aria-label="Main"><a href="#work">Incidents</a><a href="#experience">History</a><a className={s.cta} href="#contact">Report an issue</a></nav>
      </header>

      <main className={s.main}>
        <div className={s.banner} role="status"><span className={s.check} aria-hidden="true">✓</span><div><strong>All systems operational</strong><small>Updated {ukTime(now)} UK</small></div></div>

        <section className={s.intro} aria-labelledby="st-title">
          <p className={s.kicker}>{data.role} · {data.place}</p>
          <h1 id="st-title" className={s.h1}>Research compute, kept <span>green</span>.</h1>
          <p className={s.lede}>{data.intro}</p>
        </section>

        <section className={s.card} aria-label="Components">
          <div className={s.cardHead}><h2>Current components · LSE</h2><span className={s.legend}><i data-s="ok" /> Operational <i data-s="build" /> In progress</span></div>
          <ul className={s.components}>
            {data.now.map((n, i) => (
              <li key={n}><span className={s.compName}>{n}</span><span className={s.state} data-s={i === 0 ? "build" : "ok"}>{i === 0 ? "In progress" : "Operational"}</span></li>
            ))}
          </ul>
          <div className={s.uptime}>
            <div className={s.uptimeHead}><span>Career · one bar per month since {months[0]?.label}</span><span className={s.tnum}>{((active / Math.max(1, months.length)) * 100).toFixed(1)}% months in a role</span></div>
            <div className={s.bars} onMouseLeave={() => setHover(null)}>
              {months.map((x, i) => (
                <button key={x.key} type="button" className={s.bar} data-s={x.role ? "ok" : "gap"} aria-label={`${x.label}: ${x.role ?? "no role"}`} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} />
              ))}
            </div>
            <p className={s.barInfo} aria-live="polite">{shown ? <><b>{shown.label}</b> · {shown.role ?? "Between roles"}</> : "Hover or tab through the bars."}</p>
          </div>
          <p className={s.goal}><b>Planned:</b> {data.goal}</p>
        </section>

        <section className={s.slos} aria-label="Measured outcomes">
          {data.metrics.map(m => (
            <div key={m.label} className={s.slo}>
              <strong className={s.tnum}>{m.value.toLocaleString("en-GB", { minimumFractionDigits: m.decimals, maximumFractionDigits: m.decimals })}{m.suffix}</strong>
              <span>{m.label}</span>
              <small>{m.source}</small>
            </div>
          ))}
        </section>

        <section id="work" className={s.section} aria-labelledby="st-inc">
          <h2 id="st-inc" className={s.h2}>Past incidents</h2>
          <p className={s.sub}>Each project, with the failure I hit and how it was resolved.</p>
          <ol className={s.incidents}>
            {data.work.map((w, i) => (
              <li key={w.title + i} className={s.incident}>
                <Expand className={s.exp} buttonClassName={s.incHead} panelClassName={s.incPanel} disabled={!w.lesson && !w.problem} summary={<>
                  <span className={s.resolved}>Resolved</span>
                  <span className={s.incMain}><b>{w.lesson ? w.lesson.title : w.title}</b><small>{w.title} · {w.category}</small></span>
                </>}>
                  {w.problem && <p><b>Impact.</b> {w.problem}</p>}
                  {w.lesson && <p><b>Resolution.</b> {w.lesson.body}</p>}
                  {w.description && <p className={s.muted}>{w.description}</p>}
                </Expand>
                <div className={s.incFoot}>{w.tags.length > 0 && <span>{w.tags.join(" · ")}</span>}<WorkLink item={w} className={s.link} /></div>
              </li>
            ))}
          </ol>
          <Link className={s.link} href="/projects/">All projects and repos →</Link>
        </section>

        <section id="experience" className={s.section} aria-labelledby="st-hist">
          <h2 id="st-hist" className={s.h2}>History</h2>
          <ol className={s.history}>
            {data.roles.map(r => (
              <li key={r.id}>
                <div className={s.histDate}><span>{monthYear(r.start)} – {r.end ? monthYear(r.end) : "now"}</span><small><Duration start={r.start} end={r.end} /></small></div>
                <div className={s.histMain}>
                  <p className={s.histTitle}><b>{r.role}</b> <span className={s.state} data-s={r.end ? "done" : "ok"}>{r.end ? "Completed" : "Active"}</span></p>
                  <p className={s.histCo}>{r.company}{r.location ? ` · ${r.location}` : ""}</p>
                  {r.achievements.length > 0 && <ul>{r.achievements.map(a => <li key={a}>{a}</li>)}</ul>}
                </div>
              </li>
            ))}
          </ol>
          <p className={s.muted}>{data.education.join(" · ")}</p>
        </section>

        <section id="contact" className={`${s.section} ${s.card}`} aria-labelledby="st-c">
          <h2 id="st-c" className={s.h2}>Report an issue</h2>
          <p className={s.sub}>Tell me where the friction is. I&apos;ll reply with a clear next step. Or email <a className={s.link} href={`mailto:${data.email}`}>{data.email}</a>.</p>
          <ContactForm email={data.email} submit="Submit report" labels={{ message: "What are you working on?" }} placeholders={{ name: "Your name", email: "you@company.com", message: "A migration, a platform, a stubborn incident..." }} classes={{ form: s.form, field: s.field, label: s.label, input: s.input, error: s.error, button: s.btn, alert: s.error }} />
        </section>
      </main>
      <Footer data={data} className={s.footer} />
    </div>
  );
}
