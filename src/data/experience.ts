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
    description: "Building LSE's new on-premises GPU HPC cluster, leading the move off the old Fabian HPC system, running the RONIN research platform on AWS for 25 projects and 1,000 users, and securing a Trusted Research Environment for sensitive NHS data.",
    achievements: [
      "Building LSE's new on-premises GPU HPC cluster with the research computing team, using Slurm, Spack and Active Directory. Three NVIDIA H200 GPU nodes are in place, and CPU nodes will follow",
      "Leading the migration from Fabian, LSE's previous HPC system, to the new cluster and RONIN, which removes a £400,000 yearly hosting cost. The work covers reviewing the infrastructure, archiving old users and projects, and helping researchers move",
      "Built the cluster's Open OnDemand web portal for 1,000 users, giving one entry point to on-premises GPU jobs, the AWS-based HPC service and RONIN. Its configuration is kept as an Ansible playbook in GitLab",
      "Running RONIN, LSE's AWS research platform for 25 projects and 1,000 users, including provisioning, IAM, storage and VM lifecycle. Designed a three-tier machine image pipeline with EC2 Image Builder, Lambda and EventBridge, and packaged licensed software (Stata) as Ubuntu and Windows images",
      "Contained a critical PHP remote code execution vulnerability (CVSS 9.2) on an internet-facing platform: blocked public access, patched and verified the fix, confirmed from the logs that nothing was compromised, then audited every other AWS account",
      "Secured a Trusted Research Environment for sensitive NHS data: coordinated a Cyber Essentials Plus audit (assessed by Jisc) with Qualys scans across 23 hosts, ran a DSP Toolkit gap analysis, and wrote the access, data egress and image management policies",
      "Built a usage and cost baseline for LSE's two cloud research services from AWS Cost Explorer, Slurm accounting and directory data. Project costs are recovered from research grants through AWS Budgets",
      "Working with research teams on their projects, including cloud infrastructure for a RAG pipeline and a multi-terabyte data migration plan, and writing knowledge articles and training material for researchers",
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
    id: "devops-eas-2023-2025",
    company: "Enterprise Architecture Solutions",
    role: "DevOps Engineer",
    startDate: "2023-10",
    endDate: "2025-01",
    current: false,
    location: "Remote, UK",
    description: "Modernised a legacy monolith into Kubernetes-based microservices, improving scalability and cutting deployment time by 60%.",
    achievements: [
      "Migrated a legacy monolith to Kubernetes-based microservices on AWS EKS, cutting deployment time by 60%",
      "Cut manual release steps by 70% with Jenkins CI/CD pipelines integrated with Bitbucket and Kubernetes",
      "Cut incident resolution time by 40% by setting up observability with ELK, Prometheus and Grafana",
      "Designed and provisioned multi-region AWS infrastructure with Terraform, and configured failover-aware MongoDB Atlas connectivity with zero data loss during cluster disruptions",
      "Removed plaintext credentials with HashiCorp Vault, and configuration drift with Helm templates across test, staging and production",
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
    description: "SC-cleared engineer on a Home Office programme: AWS EC2, S3, IAM and EKS for customer-facing applications supporting 10,000+ concurrent users at 99.9% uptime.",
    achievements: [
      "Ran AWS EC2, S3, IAM and EKS for customer-facing applications with 10,000+ concurrent users at 99.9% uptime",
      "Presented the team's work to senior Home Office and PA Consulting stakeholders",
      "Cut mean time to recovery by 35% through structured incident management and root cause analysis",
      "Cut provisioning time by 50% by refactoring Terraform modules and CloudFormation stacks",
      "Tripled deployment frequency and cut manual release steps by 60% by automating CI/CD with Jenkins, GitHub Actions and GitLab CI",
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
    description: "Automated infrastructure provisioning with Terraform and Ansible and built CI/CD pipelines for microservices, taking releases from hours to minutes.",
    achievements: [
      "Cut release times from hours to minutes with automated CI/CD pipelines for microservices",
      "Provisioned infrastructure with Terraform and Ansible, keeping development and production in parity, and ran MinIO object storage on Kubernetes",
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
    description: "Automated AWS networking with Terraform and containerised core services, cutting environment setup time by 80%.",
    achievements: [
      "Cut environment setup time by 80% by automating AWS networking with Terraform",
      "Cut configuration errors by 50% by standardising Ansible configuration, and containerised core services with Docker and Kubernetes",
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
  "Held SC security clearance (PA Consulting, Home Office), 2021–2023",
];
