import type { Metadata } from "next";
import { GITHUB_URL, SimplePage } from "@/components/site-chrome";
import { projects } from "@/data/projects";
import { caseStudyForRepo } from "@/data/case-studies";

export const metadata: Metadata = {
  alternates: { canonical: "/projects/" },
  title: "Projects",
  description: "Infrastructure and platform projects by Humza Malak: Kubernetes, CI/CD, security scanning, automation tooling and cloud infrastructure.",
};

export default function ProjectsPage() {
  return (
    <SimplePage wide label="Work · All projects" title={<>Every build, <em>in the open.</em></>}>
      <p className="case-summary">Projects with a case study open it here. The others link to their source on GitHub.</p>
      <ol className="project-list">
        {projects.map((project, index) => {
          const study = caseStudyForRepo(project.link);
          const link = study ? { href: `/work/${study.slug}/` } : { href: project.link, target: "_blank", rel: "noopener noreferrer" };
          return (
            <li key={project.title}>
              <a className="project-row" {...link} aria-label={`${project.title}: ${study ? "case study" : "source on GitHub"}`}>
                <span className="project-index">P-{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <p className="project-type">{project.category}</p>
                  <h2>{project.title}</h2>
                  <p className="project-description">{project.description}</p>
                  <div className="tag-list">{project.techStack.map(tech => <span key={tech}>{tech}</span>)}</div>
                </div>
                <span className="project-arrow" aria-hidden="true">{study ? "→" : "↗"}</span>
              </a>
            </li>
          );
        })}
      </ol>
      <a className="text-link" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">All repositories on GitHub ↗</a>
    </SimplePage>
  );
}
