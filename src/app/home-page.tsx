"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { education, experience } from "@/data/experience";
import { featuredProjects } from "@/data/projects";
import { caseStudyForRepo } from "@/data/case-studies";
import Link from "next/link";
import { CONTACT_EMAIL, SiteFooter, SiteHeader } from "@/components/site-chrome";

type Field = "name" | "email" | "message";
type FieldErrors = Partial<Record<Field, string>>;

function validate(values: Record<Field, string>): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  if (!values.email.trim()) errors.email = "Please enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (!values.message.trim()) errors.message = "Please tell me a little about what you are working on.";
  else if (values.message.length > 5000) errors.message = "Please keep the message under 5,000 characters.";
  return errors;
}

const projects = featuredProjects.map(project => ({ name: project.title, type: project.category, description: project.description, tags: project.techStack.slice(0, 4), link: project.link, caseStudy: caseStudyForRepo(project.link)?.slug }));

const capabilities = [
  ["01", "Research computing", "HPC system build and operations, cloud-based HPC, RONIN, and support for research workloads."],
  ["02", "Distributed systems", "Kubernetes, Docker, Helm, microservices, and multi-region, high-availability design on AWS."],
  ["03", "Automation & reliability", "Python, Terraform and Ansible, CI/CD, observability, and root-cause analysis."],
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthYear = (value: string) => `${MONTHS[Number(value.slice(5, 7)) - 1]} ${value.slice(0, 4)}`;


export type HomeNote = { slug: string; title: string; excerpt: string; category: string; readTime: string };

export default function HomePage({ notes }: { notes: HomeNote[] }) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [contactInView, setContactInView] = useState(false);

  // Hide the sticky mobile CTA once the contact section it points to is on screen.
  useEffect(() => {
    const contact = document.getElementById("contact");
    if (!contact) return;
    const observer = new IntersectionObserver(([entry]) => setContactInView(entry.isIntersecting), { threshold: 0.1 });
    observer.observe(contact);
    return () => observer.disconnect();
  }, []);

  async function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = { name: String(form.get("name") ?? ""), email: String(form.get("email") ?? ""), message: String(form.get("message") ?? "") };
    const fieldErrors = validate(values);
    setErrors(fieldErrors);
    setServerError("");
    if (Object.keys(fieldErrors).length > 0) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(fieldErrors)[0]}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", { method: "POST", body: JSON.stringify(values), headers: { "Content-Type": "application/json" } });
      if (response.ok) { router.push("/thank-you/"); return; }
      const data = await response.json().catch(() => ({})) as { error?: string };
      setServerError(data.error ?? "The message could not be sent.");
      setStatus("error");
    } catch {
      setServerError("The network request failed.");
      setStatus("error");
    }
  }

  const fieldProps = (name: Field) => ({ name, "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `${name}-error` : undefined, onChange: () => errors[name] && setErrors(current => ({ ...current, [name]: undefined })) });
  const fieldError = (name: Field) => errors[name] && <span className="field-error" id={`${name}-error`}>{errors[name]}</span>;

  return (
    <main>
      <SiteHeader home />

      <section id="top" className="hero-shell section-wrap">
        <div className="hero-copy">
          <p className="eyebrow"><i /> Infrastructure &amp; HPC engineer</p>
          <h1>Make the<br /><em>invisible</em> work.</h1>
          <p className="hero-lede">I&apos;m Humza. I build the compute that researchers run on: a new HPC system, cloud-based HPC and the RONIN research cloud at LSE, after 4+ years as a DevOps engineer on AWS and Kubernetes.</p>
          <div className="hero-actions"><a className="button button-dark" href="#work">See selected work <span>↓</span></a><a className="text-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL} <span>↗</span></a></div>
        </div>
        <aside className="hero-panel" aria-label="Summary">
          <div className="hero-panel-bar"><i /><i /><i /><span>humza@hpc: ~</span></div>
          <p className="hero-panel-cmd"><span>$</span> humza status</p>
          <dl>
            <div><dt>role</dt><dd>HPC &amp; research cloud engineer · LSE</dd></div>
            <div><dt>since</dt><dd>Nov 2020 · 5 roles</dd></div>
            <div><dt>code</dt><dd>Python · Go · Bash</dd></div>
            <div><dt>cloud</dt><dd>AWS (EC2, S3, IAM, EKS) · RONIN</dd></div>
            <div><dt>delivery</dt><dd>Terraform · Ansible · Kubernetes · Helm</dd></div>
            <div><dt>observe</dt><dd>Prometheus · Grafana · ELK</dd></div>
          </dl>
          <p className="hero-panel-cmd"><span>$</span> <b className="cursor" aria-hidden="true" /></p>
        </aside>
        <div className="hero-meta"><span>01 / {notes.length > 0 ? "05" : "04"}</span><span>Based in the UK</span><span className="scroll-cue">Scroll to explore ↓</span></div>
      </section>

      <section id="approach" className="statement section-wrap"><div className="section-label">01 <span>Operating principle</span></div><div><h2>Good infrastructure should feel <strong>unremarkable.</strong></h2><p>When releases are predictable and the signal is clear, teams get their attention back. I design the layers in between: foundations, delivery, runtime, and the feedback loop that keeps them healthy.</p></div></section>

      <section className="capability-band"><div className="section-wrap capability-grid">{capabilities.map(([number, title, description]) => <article key={number}><span className="cap-number">{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div></section>

      <section id="work" className="work section-wrap"><div className="section-heading"><div><div className="section-label">02 <span>Selected work</span></div><h2>Built to hold<br /><em>under pressure.</em></h2></div><p>Small set of systems, migrations, and platform patterns built around the same question: how do we make the next change safer?</p></div><div className="project-list">{projects.map((project, index) => <a className="project-row" key={project.name} {...(project.caseStudy ? { href: `/work/${project.caseStudy}/`, "aria-label": `${project.name}: case study` } : { href: project.link, target: "_blank", rel: "noopener noreferrer", "aria-label": `${project.name} on GitHub` })}><span className="project-index">0{index + 1}</span><div><p className="project-type">{project.type}</p><h3>{project.name}</h3><p className="project-description">{project.description}</p><div className="tag-list">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div><span className="project-arrow" aria-hidden="true">↗</span></a>)}</div><a className="text-link work-all" href="/projects/">All projects and repos <span>↗</span></a></section>

      {notes.length > 0 && <section id="notes" className="notes-section"><div className="section-wrap"><div className="notes-heading"><div><div className="section-label">03 <span>Field notes</span></div><h2>Ideas worth<br /><em>shipping.</em></h2></div><p>Short, useful notes from the work: platform decisions, build logs, and the patterns I keep coming back to.</p></div><div className="notes-grid">{notes.slice(0, 3).map((note, index) => <article className="note-card" key={note.slug}><div className="note-card-top"><span>0{index + 1}</span><span>{note.readTime}</span></div><p className="note-category">{note.category}</p><h3>{note.title}</h3><p className="note-description">{note.excerpt}</p><Link className="note-link" href={`/notes/${note.slug}/`}>Read the note <span>↗</span></Link></article>)}</div><Link className="text-link work-all" href="/notes/">All notes <span>↗</span></Link></div></section>}

      <section id="experience" className="experience-section"><div className="section-wrap"><div className="section-label">{notes.length > 0 ? "04" : "03"} <span>Experience</span></div><div className="experience-intro"><h2>Proof in the<br /><em>numbers.</em></h2><p>From research computing at LSE to cloud migrations, delivery platforms and reliability work, I care about measurable movement, not a longer tool list.</p></div><div className="metric-strip"><div><strong>60<span>%</span></strong><small>shorter deployment time</small><em>Enterprise Architecture Solutions · 2023–25</em></div><div><strong>99.9<span>%</span></strong><small>uptime on AWS workloads</small><em>PA Consulting · 2021–23</em></div><div><strong>40<span>%</span></strong><small>faster incident resolution</small><em>Enterprise Architecture Solutions · 2023–25</em></div></div><div className="timeline">{experience.map(role => <article key={role.id}><div className="timeline-date">{monthYear(role.startDate)} — {role.endDate ? monthYear(role.endDate) : "now"}</div><div><h3>{role.role}</h3><p className="company">{role.company}{role.location ? ` · ${role.location}` : ""}</p><p>{role.description}</p><div className="tag-list">{role.highlights.slice(0, 4).map(item => <span key={item}>{item}</span>)}</div></div></article>)}</div><div className="education"><p className="section-label"><span>Education &amp; certifications</span></p><ul>{education.map(item => <li key={item}>{item}</li>)}</ul></div></div></section>

      <section id="contact" className="contact-section section-wrap"><div className="section-label">{notes.length > 0 ? "05" : "04"} <span>Let&apos;s talk</span></div><div className="contact-grid"><div><h2>Have a system<br />that needs <em>calm?</em></h2><p>Tell me where the friction is. I&apos;ll reply with a clear next step, not a sales funnel.</p><a className="text-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL} <span>↗</span></a></div><form onSubmit={submitContact} noValidate><label>Name<input {...fieldProps("name")} autoComplete="name" required placeholder="Your name" />{fieldError("name")}</label><label>Email<input {...fieldProps("email")} type="email" autoComplete="email" required placeholder="you@company.com" />{fieldError("email")}</label><label>What are you working on?<textarea {...fieldProps("message")} required rows={4} maxLength={5000} placeholder="A migration, a platform, a stubborn incident..." />{fieldError("message")}</label><button className="button button-orange" disabled={status === "sending"} aria-busy={status === "sending"}>{status === "sending" ? "Sending..." : "Send message ↗"}</button><p className="form-message error" role="alert">{status === "error" && <>{serverError} Please try again, or email me at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</>}</p></form></div></section>

      <SiteFooter home />
      <a className="mobile-cta" href="#contact" hidden={contactInView}>Start a conversation <span>↗</span></a>
    </main>
  );
}
