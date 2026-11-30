"use client";

// Version 6, "Git log": the career is a repository. README = intro, commit graph = roles and
// what each one shipped (one branch per role, merged into main), releases = projects, new issue = contact.
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { HomeData } from "@/data/home";
import { ContactForm } from "./contact-form";
import { monthYear, usePageBackground } from "./hooks";
import { Duration, Footer, WorkLink } from "./shared";
import s from "./v6-gitlog.module.css";

const LANES = ["#7c3aed", "#0d9488", "#ea580c", "#db2777", "#2563eb"];
function hash(text: string) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, "0").slice(0, 7);
}
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "role";

type Row = { kind: "merge" | "commit"; lane: number; color: string; branch: string; message: string; meta: string; id: string; roleId: string };

export default function GitLog({ data }: { data: HomeData }) {
  usePageBackground("#fbfbfc");
  const [selected, setSelected] = useState<string | null>(null);
  const [branch, setBranch] = useState<string | null>(null);

  const rows = useMemo(() => data.roles.flatMap((r, i): Row[] => {
    const color = LANES[i % LANES.length];
    const name = slug(r.company.split(/[ (]/)[0] + "-" + r.role);
    const dates = `${monthYear(r.start)} – ${r.end ? monthYear(r.end) : "now"}`;
    const merge: Row = { kind: "merge", lane: 0, color, branch: name, message: r.end ? `Merge branch '${name}'` : `HEAD -> ${name} (in progress)`, meta: `${r.role} · ${r.company} · ${dates}`, id: hash(r.id), roleId: r.id };
    const commits = (r.achievements.length ? r.achievements : [r.summary]).map((a, j): Row => ({ kind: "commit", lane: 1, color, branch: name, message: a, meta: r.company, id: hash(r.id + j + a), roleId: r.id }));
    return [merge, ...commits];
  }), [data.roles]);

  const branches = [...new Map(rows.map(r => [r.branch, r.color])).entries()];
  const shown = rows.filter(r => !branch || r.branch === branch);
  const detail = rows.find(r => r.id === selected);
  const detailRole = detail ? data.roles.find(r => r.id === detail.roleId) : undefined;

  return (
    <div className={s.root}>
      <header className={s.header}>
        <Link href="/" className={s.repo}><span className={s.owner}>humza</span> / <b>career</b><span className={s.pub}>public</span></Link>
        <nav aria-label="Main" className={s.tabs}><a href="#readme">README</a><a href="#experience">Commits <span>{rows.length}</span></a><a href="#work">Releases <span>{data.work.length}</span></a><a href="#contact">New issue</a></nav>
      </header>

      <main className={s.main}>
        <section id="readme" className={s.readme} aria-labelledby="g-title">
          <p className={s.file}>README.md</p>
          <div className={s.readmeBody}>
            <h1 id="g-title" className={s.h1}>{data.name}</h1>
            <p className={s.badges}>
              <span><i>role</i>{data.role}</span>
              <span><i>at</i>LSE</span>
              {data.metrics.map(m => <span key={m.label} title={m.source}><i>{m.label}</i>{m.value.toLocaleString("en-GB", { minimumFractionDigits: m.decimals, maximumFractionDigits: m.decimals })}{m.suffix}</span>)}
            </p>
            <p className={s.lede}>{data.intro}</p>
            <h2 className={s.h3}>Now</h2>
            <ul className={s.list}>{data.now.map(n => <li key={n}>{n}</li>)}</ul>
            <h2 className={s.h3}>Roadmap</h2>
            <p className={s.p}>{data.goal}</p>
            <h2 className={s.h3}>Stack</h2>
            <pre className={s.code}>{data.stack.map(g => `${(g.group + ":").padEnd(24)} ${g.items.join(", ")}`).join("\n")}</pre>
          </div>
        </section>

        <section id="experience" className={s.section} aria-labelledby="g-log">
          <div className={s.secHead}>
            <h2 id="g-log" className={s.h2}><code>git log --graph</code></h2>
            <div className={s.filters} role="group" aria-label="Filter by branch">
              <button type="button" aria-pressed={!branch} onClick={() => setBranch(null)}>all</button>
              {branches.map(([b, c]) => <button key={b} type="button" aria-pressed={branch === b} onClick={() => setBranch(x => (x === b ? null : b))} style={{ "--c": c } as React.CSSProperties}><i />{b}</button>)}
            </div>
          </div>
          <div className={s.logWrap}>
            <ol className={s.log}>
              {shown.map((r, i) => {
                const next = shown[i + 1];
                const laneOn = r.kind === "commit" || (next && next.kind === "commit" && next.roleId === r.roleId);
                return (
                  <li key={r.id} className={s.row} data-kind={r.kind} style={{ "--c": r.color } as React.CSSProperties}>
                    <span className={s.graph} aria-hidden="true">
                      <i className={s.main0} />
                      {laneOn && <i className={s.lane} data-first={r.kind === "merge" || undefined} />}
                      <b className={s.dot} data-lane={r.lane} />
                    </span>
                    <button type="button" className={s.commit} aria-pressed={selected === r.id} onClick={() => setSelected(x => (x === r.id ? null : r.id))}>
                      <span className={s.msg}>{r.kind === "merge" && <em className={s.ref}>{r.branch}</em>}{r.message}</span>
                      <span className={s.meta}><code>{r.id}</code> {r.meta}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <aside className={s.detail} aria-live="polite">
              {detail && detailRole ? (
                <>
                  <p className={s.file}>commit {detail.id}</p>
                  <p className={s.detailLine}><b>Author:</b> {data.name}</p>
                  <p className={s.detailLine}><b>Date:</b> {monthYear(detailRole.start)} – {detailRole.end ? monthYear(detailRole.end) : "now"} (<Duration start={detailRole.start} end={detailRole.end} />)</p>
                  <p className={s.detailLine}><b>Branch:</b> {detail.branch}</p>
                  <p className={s.detailMsg}>{detail.message}</p>
                  <p className={s.detailRole}>{detailRole.role} · {detailRole.company}{detailRole.location ? ` · ${detailRole.location}` : ""}</p>
                  {detailRole.highlights.length > 0 && <p className={s.badges}>{detailRole.highlights.map(h => <span key={h}>{h}</span>)}</p>}
                </>
              ) : <p className={s.hint}>Select a commit to see its details.</p>}
            </aside>
          </div>
          <p className={s.p}>{data.education.join(" · ")}</p>
        </section>

        <section id="work" className={s.section} aria-labelledby="g-rel">
          <h2 id="g-rel" className={s.h2}>Releases</h2>
          <ol className={s.releases}>
            {data.work.map((w, i) => (
              <li key={w.title + i} className={s.release}>
                <div className={s.relHead}><span className={s.tag}>v{data.work.length - i}.0</span>{i === 0 && <span className={s.latest}>Latest</span>}<h3>{w.title}</h3></div>
                {w.description && <p className={s.p}>{w.description}</p>}
                {w.lesson && <div className={s.fix}><b>fix:</b> {w.lesson.title}</div>}
                <div className={s.relFoot}>{w.tags.length > 0 && <span className={s.meta}>{w.tags.join(" · ")}</span>}<WorkLink item={w} className={s.link} gh="Source ↗" cs="Release notes →" /></div>
              </li>
            ))}
          </ol>
          <Link className={s.link} href="/projects/">All projects and repos →</Link>
        </section>

        <section id="contact" className={s.section} aria-labelledby="g-c">
          <h2 id="g-c" className={s.h2}>New issue</h2>
          <div className={s.issue}>
            <p className={s.p}>Tell me where the friction is. I&apos;ll reply with a clear next step. Or email <a className={s.link} href={`mailto:${data.email}`}>{data.email}</a>.</p>
            <ContactForm email={data.email} submit="Submit new issue" labels={{ name: "Name", email: "Email", message: "Description" }} placeholders={{ name: "Your name", email: "you@company.com", message: "A migration, a platform, a stubborn incident..." }} classes={{ form: s.form, field: s.field, label: s.label, input: s.input, error: s.error, button: s.btn, alert: s.error }} />
          </div>
        </section>
      </main>
      <Footer data={data} className={s.footer} />
    </div>
  );
}
