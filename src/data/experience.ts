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
    role: "HPC & Research Cloud Engineer",
    startDate: "2025-01-12",
    current: true,
    description: "Building LSE's new 12-node HPC cluster (NVIDIA H200 GPU and AMD EPYC CPU nodes), operating the cloud-based HPC service Fabian and the RONIN research cloud, and supporting 25 research groups to run their workloads reliably at scale.",
    achievements: [
      "Building LSE's new 12-node HPC cluster of NVIDIA H200 GPU and AMD EPYC CPU nodes (in progress), covering design, provisioning, configuration, testing and rollout to researchers",
      "Supporting 25 research groups: matching each workload to the right compute and storage, setting up environments, and helping researchers scale and debug their code",
      "Training researchers to use the HPC cluster and the research cloud",
      "Operating Fabian, LSE's cloud-based HPC service: managing capacity, software environments and reliability, and debugging failed user jobs",
      "Managing the RONIN research cloud on AWS: providing on-demand machines and clusters to research groups, controlling access, and keeping compute spend within each project's budget",
      "Writing Python and infrastructure-as-code automation for provisioning and maintenance, keeping research environments consistent and quick to start",
    ],
    metrics: [],
    techStack: [
      "HPC",
      "RONIN",
      "AWS",
      "Python",
      "Infrastructure as Code"
    ],
    highlights: [
      "HPC System Build",
      "Cloud HPC (Fabian)",
      "RONIN Research Cloud",
      "Researcher Support"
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
      "Migrated a legacy monolith to Kubernetes microservices on AWS EKS and reduced deployment time by 60%",
      "Built Jenkins pipelines with Bitbucket, Kubernetes and Helm charts for test, staging and production, removing 70% of manual release steps and ending configuration drift between environments",
      "Provisioned multi-region AWS infrastructure (EKS, IAM, VPC peering) in Terraform and set up failover-aware connections to MongoDB Atlas",
      "Replaced plaintext secrets with HashiCorp Vault sidecar injection",
      "Deployed ELK, Prometheus and Grafana across the platform, which cut incident resolution time by 40%",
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
      "Managed AWS EC2, S3, IAM and EKS for customer-facing applications with 10,000+ concurrent users and 99.9% uptime",
      "Presented the team's work to senior Home Office and PA Consulting stakeholders",
      "Worked with development teams to remove 60% of manual deployment work",
      "Refactored Terraform modules and CloudFormation stacks and halved infrastructure provisioning time",
      "Automated CI/CD in Jenkins, GitHub Actions and GitLab CI and tripled deployment frequency",
      "Diagnosed server, network and database incidents and reduced MTTR by 35%",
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
      "Automated build, test and deploy pipelines for microservices and brought release time down from hours to minutes",
      "Used Terraform and Ansible to keep development and production matched, and ran MinIO object storage on Kubernetes",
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
      "Wrote Terraform for AWS VPCs, subnets and firewall rules and reduced environment setup time by 80%",
      "Standardised Ansible configuration and containerised services with Docker and Kubernetes, halving configuration errors and speeding up onboarding",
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
