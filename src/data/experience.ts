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

export const experience: ExperienceRole[] = [
  {
    id: "hpc-lse-2025",
    company: "London School of Economics and Political Science (LSE)",
    role: "Research Environment Specialist",
    startDate: "2026-01-12",
    current: true,
    description: "Leading the decommissioning of LSE’s legacy HPC platform (Fabian), a £400k/year saving, deploying a new NVIDIA H200 GPU cluster with an Open OnDemand portal for 1,000 users, running the RONIN research platform on AWS, and securing a Trusted Research Environment for sensitive NHS data.",
    achievements: [
      "£400k/year cost elimination: Leading the decommissioning of LSE’s legacy HPC platform (Fabian) and migrating researchers onto a new on-premises GPU cluster and AWS (RONIN), covering architecture reviews, data archiving, and hands-on user transitions",
      "Researcher-facing AI & data delivery: Partnering directly with research teams to architect cloud infrastructure for a RAG pipeline, plan multi-terabyte data migrations, and produce practical onboarding and training materials",
      "On-premises GPU cluster & self-service portal: Deploying LSE’s NVIDIA H200 GPU HPC cluster (Slurm, Spack, Active Directory) and built its Open OnDemand web portal (automated via Ansible in GitLab), giving 1,000 users unified access to on-premises GPUs, AWS HPC, and RONIN",
      "AWS research platform & image automation: Operating RONIN across 25 research projects and 1,000 users (IAM, storage, VM lifecycles), and designed an automated three-tier image pipeline (EC2 Image Builder, Lambda, EventBridge) to package licensed software (Stata) for Ubuntu and Windows",
      "Critical incident response (CVSS 9.2): Contained an active PHP remote code execution risk on an internet-facing platform by isolating public access, patching and verifying the fix, auditing logs to confirm zero compromise, and reviewing all remaining AWS accounts",
      "NHS compliance & FinOps: Secured a Trusted Research Environment for sensitive NHS data—leading a Jisc-assessed Cyber Essentials Plus audit (Qualys across 23 hosts), NHS DSP Toolkit gap analysis, and security policies—and built an AWS Cost Explorer/Slurm usage baseline to enable grant cost recovery via AWS Budgets",
    ],
    metrics: [],
    techStack: [
      "Slurm",
      "Open OnDemand",
      "RONIN",
      "AWS",
      "Ansible",
      "Qualys"
    ],
    highlights: [
      "HPC Cluster Build",
      "Fabian Migration Lead",
      "RONIN Research Platform",
      "NHS Trusted Research Environment"
    ]
  },
  {
    id: "career-break-2025",
    company: "Independent projects",
    role: "Career break",
    startDate: "2025-01",
    endDate: "2026-01",
    current: false,
    description: "Took a planned career break to care for a family member whilst building independent cloud, automation, and infrastructure projects (github.com/humzamalak | humzamalak.dev).",
    achievements: [],
    metrics: [],
    techStack: ["AWS", "Kubernetes", "Terraform", "GitHub Actions"],
    highlights: ["Independent cloud and infrastructure projects"]
  },
  {
    id: "devops-eas-2023-2025",
    company: "Enterprise Architecture Solutions",
    role: "DevOps Engineer",
    startDate: "2023-10",
    endDate: "2025-01",
    current: false,
    location: "Remote, UK",
    description: "Re-architected a legacy monolith into Kubernetes microservices on AWS EKS, accelerating deployment times by 60%.",
    achievements: [
      "Re-architected a legacy monolith into Kubernetes microservices on AWS EKS, accelerating deployment times by 60%",
      "Automated release pipelines with Jenkins, Bitbucket, and Kubernetes, eliminating 70% of manual deployment steps",
      "Built multi-region AWS infrastructure in Terraform with failover-aware MongoDB Atlas connections, ensuring zero data loss during cluster disruptions",
      "Deployed centralised observability (ELK, Prometheus, Grafana) that shortened incident resolution by 40%, replaced plaintext secrets with HashiCorp Vault, and standardised test, staging, and production environments with Helm",
    ],
    metrics: [
      { label: "Deployment Time", value: 60, unit: "%", improvement: "reduction" },
      { label: "Manual Release Steps", value: 70, unit: "%", improvement: "reduction" },
      { label: "Incident Resolution Time", value: 40, unit: "%", improvement: "reduction" }
    ],
    techStack: [
      "AWS",
      "EKS",
      "Terraform",
      "IAM",
      "VPC Peering",
      "Kubernetes",
      "Jenkins",
      "Bitbucket",
      "Helm",
      "HashiCorp Vault",
      "Prometheus",
      "Grafana",
      "ELK Stack",
      "MongoDB Atlas",
      "Docker",
      "Python",
      "Bash"
    ],
    highlights: [
      "Microservices Migration",
      "Multi-Region Resilience",
      "Secrets Management",
      "Observability",
      "Helm Templating",
      "High Availability Data"
    ]
  },
  {
    id: "devops-pa-2021-2023",
    company: "PA Consulting",
    role: "DevOps Engineer",
    startDate: "2021-09",
    endDate: "2023-09",
    current: false,
    location: "Remote, UK",
    description: "SC-cleared engineer on a UK Home Office programme, operating production AWS platforms for 10,000+ concurrent users at 99.9% uptime.",
    achievements: [
      "Operated production AWS (EC2, S3, IAM, EKS) platforms supporting 10,000+ concurrent users at 99.9% uptime, presenting technical progress and architecture updates directly to senior Home Office and PA Consulting stakeholders",
      "Tripled deployment frequency and removed 60% of manual release steps through CI/CD automation across Jenkins, GitHub Actions, and GitLab CI",
      "Halved infrastructure provisioning time by refactoring Terraform modules and CloudFormation stacks, and reduced mean time to recovery by 35% through structured incident response and root cause analysis",
    ],
    metrics: [
      { label: "Uptime", value: 99.9, unit: "%" },
      { label: "Infra Deployment Time", value: 50, unit: "%", improvement: "reduction" },
      { label: "Deployment Frequency", value: 3, unit: "x", improvement: "increase" },
      { label: "MTTR", value: 35, unit: "%", improvement: "reduction" }
    ],
    techStack: [
      "AWS",
      "EC2",
      "S3",
      "IAM",
      "EKS",
      "Terraform",
      "CloudFormation",
      "Jenkins",
      "GitLab CI",
      "GitHub Actions",
      "Kubernetes",
      "Docker",
      "Python",
      "Bash",
      "Git",
      "Bitbucket"
    ],
    highlights: [
      "High Availability",
      "CI/CD Automation",
      "Infrastructure as Code",
      "Incident Response",
      "Cross-Functional Collaboration"
    ]
  },
  {
    id: "devops-penta-3mo",
    company: "Penta Technology",
    role: "DevOps Engineer",
    startDate: "2021-03",
    endDate: "2021-05",
    current: false,
    location: "Remote, UK",
    description: "Automated microservices CI/CD, reducing releases from hours to minutes.",
    achievements: [
      "Automated microservices CI/CD (reducing releases from hours to minutes), maintained dev/prod parity with Terraform and Ansible, and operated MinIO object storage on Kubernetes",
    ],
    metrics: [
      { label: "Release Time", value: "minutes", improvement: "from hours" }
    ],
    techStack: [
      "Terraform",
      "Ansible",
      "Kubernetes",
      "Docker",
      "Jenkins",
      "Git"
    ],
    highlights: [
      "Environment Parity",
      "Microservices CI/CD"
    ]
  },
  {
    id: "junior-devsecops-grabyo-3mo",
    company: "Grabyo",
    role: "Junior DevSecOps Engineer",
    startDate: "2020-11",
    endDate: "2021-01",
    current: false,
    location: "Remote, UK",
    description: "Automated AWS networking with Terraform, making environment setup 80% faster.",
    achievements: [
      "Automated AWS networking with Terraform (80% faster environment setup), standardised Ansible (50% fewer configuration errors), and containerised core services with Docker and Kubernetes",
    ],
    metrics: [
      { label: "Environment Setup Time", value: 80, unit: "%", improvement: "reduction" },
      { label: "Configuration Errors", value: 50, unit: "%", improvement: "reduction" }
    ],
    techStack: [
      "AWS",
      "Terraform",
      "Docker",
      "Kubernetes",
      "Ansible",
      "Git"
    ],
    highlights: [
      "Network Automation",
      "Containerisation",
      "Secure Provisioning"
    ]
  }
];

export const education = [
  "BSc Computer Science (Hons), University of Kent, 2019",
  "SC Security Clearance (held via PA Consulting, Home Office), 2021–2023",
];
