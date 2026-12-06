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
    description: "Support 25 research groups: building LSE's new High Performance Computing system, running the cloud-based HPC service Fabian and the RONIN research cloud platform, and working with researchers to run their workloads reliably at scale.",
    achievements: [
      "Building LSE's new HPC system end to end: design, provisioning, configuration, testing and rollout to research users",
      "Run Fabian, LSE's cloud-based HPC system: operations, capacity, software environments, reliability and debugging of user jobs",
      "Manage the RONIN research cloud platform on AWS: on-demand machines and clusters for research groups, access, and compute spend within project budgets",
      "Work with 25 research groups to match workloads to the right compute and storage, set up environments, and scale and troubleshoot their code",
      "Train researchers to use the HPC system and the research cloud",
      "Automate provisioning and maintenance in Python and infrastructure as code so research environments are consistent and reproducible"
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
      "Modernised a legacy monolith into Kubernetes-based microservices, cutting deployment time by 60%",
      "Built Jenkins CI/CD pipelines integrated with Bitbucket and Kubernetes, reducing manual release steps by 70%",
      "Designed and provisioned multi-region AWS infrastructure with Terraform, improving resilience and business continuity",
      "Integrated HashiCorp Vault for secrets management, eliminating plaintext credentials and improving compliance",
      "Implemented end-to-end observability with ELK, Prometheus and Grafana, reducing incident resolution time by 40%",
      "Developed Helm deployment templates across test, staging and production to eliminate configuration drift"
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
    description: "SC-cleared engineer on a Home Office engagement: AWS EC2, S3, IAM and EKS for customer-facing applications supporting 10,000+ concurrent users at 99.9% uptime.",
    achievements: [
      "Managed AWS EC2, S3, IAM and EKS for customer-facing applications supporting 10,000+ concurrent users at 99.9% uptime",
      "Refactored Terraform modules and CloudFormation stacks, reducing infrastructure provisioning time by 50%",
      "Automated CI/CD pipelines with Jenkins, GitHub Actions and GitLab CI, tripling deployment frequency",
      "Reduced MTTR by 35% through proactive incident management and root cause analysis",
      "Presented work to senior Home Office and PA Consulting stakeholders"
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
      "Automated infrastructure provisioning with Terraform and Ansible, keeping development and production in parity",
      "Built CI/CD pipelines for microservices, reducing release times from hours to minutes",
      "Managed MinIO object storage within Kubernetes, improving data reliability and backup efficiency"
    ],
    metrics: [
      { label: "Release Time", value: "minutes", improvement: "from hours" }
    ],
    techStack: [
      "Terraform",
      "Ansible",
      "Kubernetes",
      "MinIO",
      "Docker",
      "Jenkins",
      "Git"
    ],
    highlights: [
      "Environment Parity",
      "Microservices CI/CD",
      "Object Storage Management"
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
      "Automated AWS networking with Terraform, reducing environment setup time by 80%",
      "Containerised core services with Docker and Kubernetes, and standardised Ansible configurations, cutting configuration errors by 50%"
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
];
