import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SimplePage } from "@/components/site-chrome";
import { caseStudies, getCaseStudy } from "@/data/case-studies";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map(study => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const study = getCaseStudy((await params).slug);
  if (!study) return {};
  return { title: study.title, description: study.summary, alternates: { canonical: `/work/${study.slug}/` } };
}

export default async function CaseStudyPage({ params }: Params) {
  const study = getCaseStudy((await params).slug);
  if (!study) notFound();
  const index = caseStudies.findIndex(s => s.slug === study.slug);
  const next = caseStudies[(index + 1) % caseStudies.length];
  return (
    <SimplePage wide label={`Case study ${String(index + 1).padStart(2, "0")} · ${study.category}`} title={study.title}>
      <p className="case-summary">{study.summary}</p>
      <div className="case-meta">
        <a className="text-link" href={study.repo} target="_blank" rel="noopener noreferrer">Source on GitHub ↗</a>
        <div className="tag-list">{study.stack.map(tech => <span key={tech}>{tech}</span>)}</div>
      </div>

      <div className="prose">
        <h2>How it fits together</h2>
      </div>
      <ol className="case-flow" aria-label="Architecture, in order">
        {study.flow.map(stage => (
          <li key={stage.label}>
            <strong>{stage.label}</strong>
            <ul>{stage.items.map(item => <li key={item}>{item}</li>)}</ul>
          </li>
        ))}
      </ol>

      <div className="prose">
        <h2>The problem</h2>
        <p>{study.problem}</p>

        <h2>What I built</h2>
        <ul>{study.built.map(item => <li key={item}>{item}</li>)}</ul>

        <h2>Decisions</h2>
        <ul>{study.decisions.map(item => <li key={item}>{item}</li>)}</ul>

        <aside className="case-lesson">
          <p className="kicker">What went wrong</p>
          <h2>{study.lesson.title}</h2>
          <p>{study.lesson.body}</p>
        </aside>

        <h2>What I would improve next</h2>
        <ul>{study.next.map(item => <li key={item}>{item}</li>)}</ul>
      </div>

      <div className="case-foot">
        <Link className="text-link" href="/projects/">← All projects</Link>
        {next && next.slug !== study.slug && <Link className="text-link" href={`/work/${next.slug}/`}>Next: {next.title} →</Link>}
      </div>
    </SimplePage>
  );
}
