// One data shape for every home page version, built from the real site data.
// `worstCase` makes a stress-test copy (long, short, empty, non-Latin, emoji, huge numbers)
// so each layout can be checked before it ships. It is only used on /prototype/ pages.
import { caseStudyForRepo } from "@/data/case-studies";
import { education, experience } from "@/data/experience";
import { featuredProjects } from "@/data/projects";
import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/components/site-chrome";

export type HomeNote = { slug: string; title: string; excerpt: string; category: string; readTime: string };

export type WorkItem = {
  title: string;
  category: string;
  description: string;
  tags: string[];
  href: string;
  external: boolean;
  lesson?: { title: string; body: string };
  problem?: string;
  flow?: { label: string; items: string[] }[];
  stack?: string[];
};

export type RoleItem = { id: string; role: string; company: string; location?: string; start: string; end?: string; summary: string; achievements: string[]; highlights: string[] };

export type Metric = { value: number; decimals: number; suffix: string; label: string; source: string };

export type HomeData = {
  name: string;
  role: string;
  place: string;
  intro: string;
  email: string;
  github: string;
  linkedin: string;
  now: string[];
  /** What he wants to do next, from the CV profile. */
  goal: string;
  capabilities: { title: string; body: string }[];
  metrics: Metric[];
  work: WorkItem[];
  roles: RoleItem[];
  education: string[];
  stack: { group: string; items: string[] }[];
  notes: HomeNote[];
};

export function buildHomeData(notes: HomeNote[]): HomeData {
  return {
    name: "Humza Malak",
    role: "Infrastructure & HPC engineer",
    place: "London, UK",
    intro: "I build the compute that researchers run on: a new HPC system, cloud-based HPC and the RONIN research cloud at LSE, after 4+ years as a DevOps engineer on AWS and Kubernetes.",
    email: CONTACT_EMAIL,
    github: GITHUB_URL,
    linkedin: LINKEDIN_URL,
    now: ["Building LSE's new HPC system", "Running Fabian, the cloud-based HPC service", "Managing the RONIN research cloud on AWS"],
    goal: "Next, I want to apply this to empirical AI safety research: on-demand research infrastructure, data and environment pipelines, and the systems that make ML experiments fast, reproducible and debuggable.",
    capabilities: [
      { title: "Research computing", body: "HPC system build and operations, cloud-based HPC, RONIN, and support for research workloads." },
      { title: "Distributed systems", body: "Kubernetes, Docker, Helm, microservices, and multi-region, high-availability design on AWS." },
      { title: "Automation & reliability", body: "Python, Terraform and Ansible, CI/CD, observability, and root-cause analysis." },
    ],
    metrics: [
      { value: 60, decimals: 0, suffix: "%", label: "shorter deployment time", source: "Enterprise Architecture Solutions · 2023–25" },
      { value: 99.9, decimals: 1, suffix: "%", label: "uptime on AWS workloads", source: "PA Consulting · 2021–23" },
      { value: 40, decimals: 0, suffix: "%", label: "faster incident resolution", source: "Enterprise Architecture Solutions · 2023–25" },
    ],
    work: featuredProjects.map(project => {
      const study = caseStudyForRepo(project.link);
      return {
        title: project.title,
        category: project.category,
        description: project.description,
        tags: project.techStack.slice(0, 5),
        href: study ? `/work/${study.slug}/` : project.link,
        external: !study,
        lesson: study?.lesson,
        problem: study?.problem,
        flow: study?.flow,
        stack: study?.stack,
      };
    }),
    roles: experience.map(role => ({ id: role.id, role: role.role, company: role.company, location: role.location, start: role.startDate, end: role.endDate, summary: role.description, achievements: role.achievements, highlights: role.highlights })),
    education,
    stack: [
      { group: "Programming", items: ["Python", "Go", "Bash"] },
      { group: "HPC & research", items: ["HPC", "RONIN", "Fabian", "Scheduling"] },
      { group: "Distributed systems", items: ["Kubernetes", "Docker", "Helm", "Microservices"] },
      { group: "Cloud", items: ["AWS", "EC2", "S3", "IAM", "EKS", "CloudFormation"] },
      { group: "Infrastructure as code", items: ["Terraform", "Ansible"] },
      { group: "Observability", items: ["Prometheus", "Grafana", "ELK Stack"] },
      { group: "CI/CD & security", items: ["GitHub Actions", "Jenkins", "GitLab CI", "Vault"] },
    ],
    notes,
  };
}

const LONG = "Exceptionally long title that keeps going to check wrapping, truncation and alignment in every layout";
const URLISH = "https://github.com/humzamalak/Production-Ready-EKS-Cluster-with-GitOps-and-Vault-and-Prometheus";

export function worstCase(data: HomeData): HomeData {
  const [first, ...rest] = data.work;
  return {
    ...data,
    role: "Principal Infrastructure, HPC, Research Cloud & Platform Reliability Engineer",
    now: [...data.now, "Migrating 伦敦政治经济学院 workloads 🚀", URLISH],
    metrics: [
      { ...data.metrics[0], value: 1234567, decimals: 0, suffix: "", label: "jobs scheduled without a single page to the on-call engineer this year" },
      { ...data.metrics[1], value: 0, decimals: 0, suffix: "%" },
      data.metrics[2],
    ],
    work: [
      { ...first, title: `${LONG} ${first.title}`, description: `${first.description} ${first.description} ${first.description}`, tags: [...first.tags, "Ünïcödé-tag", "ラベル", "🧪"] },
      { ...rest[0], title: "X", description: "", tags: [], lesson: undefined, problem: undefined },
      { ...rest[1], title: URLISH, tags: ["A-really-long-single-tag-without-spaces-at-all"] },
      ...rest.slice(2),
      { ...first, title: "Платформа данных для исследований", category: "研究计算", description: "Описание проекта на русском языке, чтобы проверить переносы строк.", tags: ["Kubernetes"], href: "/work/eks-gitops-platform/", external: false },
    ],
    roles: [
      { ...data.roles[0], role: LONG, company: "London School of Economics and Political Science (LSE) — Data Science Institute & Research Computing", achievements: [...data.roles[0].achievements, URLISH] },
      ...data.roles.slice(1, 3),
      { ...data.roles[3], role: "SRE", company: "Q", location: undefined, highlights: [], achievements: [] },
      ...data.roles.slice(4),
    ],
    stack: [...data.stack, { group: "Everything else that might fit here", items: ["Slurm", "Lustre", "OpenStack", "Ceph", "Nix", "Spack", "EasyBuild", "Singularity", "Apptainer", "MPI"] }],
    notes: Array.from({ length: 7 }, (_, i) => ({ slug: `n${i}`, title: i === 0 ? LONG : i === 1 ? "Hi" : `Note ${i} 📓`, excerpt: i === 2 ? "" : "Short, useful notes from the work.", category: i === 3 ? "研究" : "Platform", readTime: `${i * 7 + 1} min` })),
  };
}
