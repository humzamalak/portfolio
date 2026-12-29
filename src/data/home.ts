// Home page data, built from the real site data.
// `worstCase` makes a stress-test copy (long, short, empty, non-Latin, emoji, huge numbers).
// To check a layout change, render `worstCase(data)` in app/page.tsx locally; never ship it.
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

export type SkillRef = { label: string; detail: string; href: string };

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
  /** For each skill in `stack`: the roles and featured projects on the page that mention it. */
  skillRefs: Record<string, SkillRef[]>;
  notes: HomeNote[];
};

// Extra words a skill goes by in the CV text.
const ALIASES: Record<string, string[]> = {
  "ELK Stack": ["ELK"],
  Microservices: ["microservice"],
  Scheduling: ["schedul", "user jobs"],
  HPC: ["High Performance Computing", "HPC"],
  Kubernetes: ["Kubernetes", "EKS", "kubectl", "Minikube"],
  AWS: ["AWS", "EC2", "S3", "EKS"],
  "GitHub Actions": ["GitHub Actions"],
  Fabian: ["Fabian"],
  "NVIDIA H200 GPU clusters": ["H200"],
  "Active Directory": ["Active Directory"],
};

function mentions(text: string, skill: string) {
  return (ALIASES[skill] ?? [skill]).some(word => {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Short names (Go, S3, IAM) must match case and whole word; longer ones ignore case and may be a word start.
    return word.length <= 3 ? new RegExp(`\\b${escaped}\\b`).test(text) : new RegExp(`\\b${escaped}`, "i").test(text);
  });
}

export function buildHomeData(notes: HomeNote[]): HomeData {
  const data = buildBase(notes);
  // Roles match on the CV text only (title, summary, bullets), so a link always points at words the reader can see.
  const roleTexts = experience.map(role => ({ id: role.id, label: role.company.replace(/ \(.*\)$/, "").replace("London School of Economics and Political Science", "LSE"), detail: role.role, text: [role.role, role.description, ...role.achievements].join(" ") }));
  const workTexts = featuredProjects.map((project, i) => {
    const study = caseStudyForRepo(project.link);
    return { i, label: project.title, detail: `P-${String(i + 1).padStart(2, "0")} · ${project.category}`, text: [project.title, project.description, ...project.techStack, ...(study ? [...study.stack, ...study.built] : [])].join(" ") };
  });
  const skillRefs: Record<string, SkillRef[]> = {};
  for (const skill of data.stack.flatMap(g => g.items)) {
    skillRefs[skill] = [
      ...roleTexts.filter(r => mentions(r.text, skill)).map(r => ({ label: r.label, detail: r.detail, href: `#role-${r.id}` })),
      ...workTexts.filter(w => mentions(w.text, skill)).map(w => ({ label: w.label, detail: w.detail, href: `#work-${w.i + 1}` })),
    ];
  }
  return { ...data, skillRefs };
}

function buildBase(notes: HomeNote[]): Omit<HomeData, "skillRefs"> {
  return {
    name: "Humza Malak",
    role: "Forward deployed & cloud platform engineer",
    place: "London, UK",
    intro: "I work alongside the people who use what I build, find the real problem, and ship it in their environment. Today that is researchers at LSE; before that, four years shipping AWS and Kubernetes platforms for consulting clients and product teams.",
    email: CONTACT_EMAIL,
    github: GITHUB_URL,
    linkedin: LINKEDIN_URL,
    now: ["Leading the move off Fabian, LSE’s legacy HPC platform (£400k/year saved)", "Helping configure LSE’s NVIDIA H200 GPU cluster, with its Open OnDemand portal for 1,000 users", "Running RONIN, LSE’s AWS research platform, for 25 research projects"],
    goal: "Next, I want a forward deployed engineering role: embedded with customers, scoping the real problem, and shipping working systems in their environment, from the first call to production.",
    capabilities: [
      { title: "Embedded delivery", body: "Work directly with users and clients: scope the problem, build in their environment, hand over to their team, and own it to production." },
      { title: "Cloud & platforms", body: "AWS, Kubernetes, Terraform and CI/CD, from a quick prototype to a multi-region production setup." },
      { title: "Automation & reliability", body: "Python, Terraform and Ansible, CI/CD, observability, and root-cause analysis." },
    ],
    metrics: [
      { value: 25, decimals: 0, suffix: "", label: "research projects on RONIN", source: "LSE · 2026–now" },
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
      { group: "Programming", items: ["Python", "Bash"] },
      { group: "GPU/HPC", items: ["NVIDIA H200 GPU clusters", "Slurm", "Spack", "Open OnDemand", "RONIN", "Active Directory"] },
      { group: "Distributed systems", items: ["Kubernetes", "Docker", "Helm", "Microservices"] },
      { group: "Cloud", items: ["AWS", "EKS", "EC2", "S3", "IAM", "VPC", "Lambda", "EventBridge", "CloudFormation"] },
      { group: "Infrastructure as code", items: ["Terraform", "Ansible"] },
      { group: "Observability", items: ["Prometheus", "Grafana", "ELK Stack"] },
      { group: "CI/CD & security", items: ["GitLab CI", "GitHub Actions", "Jenkins", "HashiCorp Vault"] },
      { group: "Data", items: ["MongoDB Atlas", "MinIO"] },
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
