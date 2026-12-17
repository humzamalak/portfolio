export interface ExperienceMetric {
  label: string;
  value: string | number;
  unit?: string;
  improvement?: string;
}

export interface ExperienceRole {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  location?: string;
  description: string;
  achievements: string[];
  metrics: ExperienceMetric[];
  techStack: string[];
  highlights: string[];
}

import cv from "@/data/cv.json";

/** One job in `cv.json` (JSON Resume format). */
interface CvWork {
  id: string;
  name: string;
  position: string;
  location?: string;
  startDate: string;
  endDate?: string;
  highlights: string[];
}

/** What the site shows for a role on top of the CV: the short summary, figures, stack and tags. */
type SiteExtras = Pick<ExperienceRole, "description" | "metrics" | "techStack" | "highlights">;

// The CV facts (employer, title, dates, bullets) live only in cv.json. The same file is published at
// /cv.json, and the job search bot reads it from there. Change the CV there, not here.
const siteExtras: Record<string, SiteExtras> = {
  "hpc-lse-2025": {
    description: "Leading the decommissioning of LSE’s legacy HPC platform (Fabian), a £400k/year saving, deploying a new NVIDIA H200 GPU cluster with an Open OnDemand portal for 1,000 users, running the RONIN research platform on AWS, and securing a Trusted Research Environment for sensitive NHS data.",
    metrics: [],
    techStack: ["Slurm", "Open OnDemand", "RONIN", "AWS", "Ansible", "Qualys"],
    highlights: ["HPC Cluster Build", "Fabian Migration Lead", "RONIN Research Platform", "NHS Trusted Research Environment"],
  },
  "career-break-2025": {
    description: "Took a planned career break whilst building independent cloud, automation, and infrastructure projects (github.com/humzamalak | humzamalak.dev).",
    metrics: [],
    techStack: ["AWS", "Kubernetes", "Terraform", "GitHub Actions"],
    highlights: ["Independent cloud and infrastructure projects"],
  },
  "devops-eas-2023-2025": {
    description: "Re-architected a legacy monolith into Kubernetes microservices on AWS EKS, accelerating deployment times by 60%.",
    metrics: [{"label": "Deployment Time", "value": 60, "unit": "%", "improvement": "reduction"}, {"label": "Manual Release Steps", "value": 70, "unit": "%", "improvement": "reduction"}, {"label": "Incident Resolution Time", "value": 40, "unit": "%", "improvement": "reduction"}],
    techStack: ["AWS", "EKS", "Terraform", "IAM", "VPC Peering", "Kubernetes", "Jenkins", "Bitbucket", "Helm", "HashiCorp Vault", "Prometheus", "Grafana", "ELK Stack", "MongoDB Atlas", "Docker", "Python", "Bash"],
    highlights: ["Microservices Migration", "Multi-Region Resilience", "Secrets Management", "Observability", "Helm Templating", "High Availability Data"],
  },
  "devops-pa-2021-2023": {
    description: "SC-cleared engineer on a UK Home Office programme, operating production AWS platforms for 10,000+ concurrent users at 99.9% uptime.",
    metrics: [{"label": "Uptime", "value": 99.9, "unit": "%"}, {"label": "Infra Deployment Time", "value": 50, "unit": "%", "improvement": "reduction"}, {"label": "Deployment Frequency", "value": 3, "unit": "x", "improvement": "increase"}, {"label": "MTTR", "value": 35, "unit": "%", "improvement": "reduction"}],
    techStack: ["AWS", "EC2", "S3", "IAM", "EKS", "Terraform", "CloudFormation", "Jenkins", "GitLab CI", "GitHub Actions", "Kubernetes", "Docker", "Python", "Bash", "Git", "Bitbucket"],
    highlights: ["High Availability", "CI/CD Automation", "Infrastructure as Code", "Incident Response", "Cross-Functional Collaboration"],
  },
  "devops-penta-3mo": {
    description: "Automated microservices CI/CD, reducing releases from hours to minutes.",
    metrics: [{"label": "Release Time", "value": "minutes", "improvement": "from hours"}],
    techStack: ["Terraform", "Ansible", "Kubernetes", "Docker", "Jenkins", "Git"],
    highlights: ["Environment Parity", "Microservices CI/CD"],
  },
  "junior-devsecops-grabyo-3mo": {
    description: "Automated AWS networking with Terraform, making environment setup 80% faster.",
    metrics: [{"label": "Environment Setup Time", "value": 80, "unit": "%", "improvement": "reduction"}, {"label": "Configuration Errors", "value": 50, "unit": "%", "improvement": "reduction"}],
    techStack: ["AWS", "Terraform", "Docker", "Kubernetes", "Ansible", "Git"],
    highlights: ["Network Automation", "Containerisation", "Secure Provisioning"],
  },
};

export function roleFromCv(work: CvWork, extras: Record<string, SiteExtras> = siteExtras): ExperienceRole {
  const extra = extras[work.id];
  if (!extra) throw new Error(`cv.json role "${work.id}" has no entry in siteExtras (src/data/experience.ts)`);
  return {
    id: work.id,
    company: work.name,
    role: work.position,
    startDate: work.startDate,
    ...(work.endDate ? { endDate: work.endDate } : {}),
    current: !work.endDate,
    ...(work.location ? { location: work.location } : {}),
    achievements: work.highlights,
    ...extra,
  };
}

export const experience: ExperienceRole[] = (cv.work as CvWork[]).map(work => roleFromCv(work));

export const education = [
  ...cv.education.map(e => `${e.studyType} ${e.area}, ${e.institution}, ${e.endDate}`),
  ...cv.certificates.map(c => `${c.name}, ${c.startDate}–${c.endDate}`),
];
