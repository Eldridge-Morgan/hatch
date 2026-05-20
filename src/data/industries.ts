export interface UseCase {
  agent: string;
  description: string;
  scale: string;
}

export interface Industry {
  slug: string;
  number: string;
  name: string;
  tagline: string;
  tags: string;
  description: string;
  metaDescription: string;
  heroSubtitle: string;
  problem: string[];
  whatHatchHandles: string[];
  useCases: UseCase[];
  pocOutcome: string;
  pocMetrics: string[];
  whyNow: string;
}

export const industries: Industry[] = [
  {
    slug: "fintech",
    number: "01",
    name: "Fintech & Digital Lending",
    tagline: "Fraud detection and credit agents that actually run at transaction volume.",
    tags: "fraud · credit · compliance",
    description: "Fraud detection, credit decisioning, and compliance monitoring agents — built by your team, blocked by infra.",
    metaDescription: "How fintechs use Hatch to run fraud detection, credit decisioning, and compliance agents in production — with retry logic, audit trails, and autoscaling at transaction volume.",
    heroSubtitle: "Your fraud detection agent catches synthetic identity fraud better than your rules engine. It works in staging. It demos well. But when transaction volume spikes 10x on a Friday afternoon, it falls over. Hatch fixes that.",
    problem: [
      "Fintech teams build AI agents for fraud detection, credit decisioning, and compliance monitoring. These agents work in controlled environments — 50 test transactions, clean data, predictable load. The demo is impressive.",
      "Production is different. Credit bureau APIs time out. Transaction volume spikes unpredictably. A fraud detection agent that retries from scratch after a failure reprocesses the entire batch — doubling latency and burning compute. When it makes a decision without proper logging, your compliance team can't sign off.",
      "The gap between demo and production isn't the model. It's the infrastructure around it: retry logic that resumes from the last successful step, structured audit logs that satisfy regulators, autoscaling that handles 10,000 transactions per hour without manual intervention, and human approval gates before the agent blocks a customer's card.",
      "Your platform team runs Kubernetes. They manage microservices. But an agent that makes financial decisions, fails mid-workflow, and needs an immutable audit trail is a fundamentally different workload. It needs a runtime built for agent-shaped work.",
    ],
    whatHatchHandles: [
      "Step-level retry — when a credit bureau API times out, the agent resumes from the exact step that failed, not from scratch",
      "Human approval gates — flag a suspicious transaction, pause, wait for a compliance officer to approve before blocking the card",
      "Structured audit logging — every decision the agent makes is logged with full context, queryable by your compliance team",
      "Queue-based autoscaling — scale from 2 to 500 instances based on transaction queue depth, not CPU utilization",
      "Graceful degradation — when downstream services are slow, the agent queues work instead of dropping transactions",
      "Prometheus and PagerDuty integration — your existing monitoring stack, not a separate dashboard",
    ],
    useCases: [
      {
        agent: "Transaction monitor",
        description: "Pulls transactions from a Kafka stream, runs fraud detection model and rules, flags or clears each transaction, and escalates to ops with full context when confidence is low.",
        scale: "10,000+ transactions/hour with sub-200ms decision latency",
      },
      {
        agent: "Credit decisioning agent",
        description: "Ingests loan applications, pulls credit bureau data from multiple providers, runs underwriting rules, and generates approval recommendations with full audit trail.",
        scale: "500+ applications/day across multiple lending products",
      },
      {
        agent: "Compliance monitor",
        description: "Continuously monitors transactions against regulatory rules, flags potential violations, generates structured reports for compliance officers, and maintains immutable decision logs.",
        scale: "Continuous monitoring across all transaction types",
      },
    ],
    pocOutcome: "Take your existing fraud detection or credit decisioning agent — the one that's built but stuck in staging. Deploy it on Hatch. In two weeks, see it handling real transaction volume with full observability, retry logic, and audit trails.",
    pocMetrics: [
      "10,000 transactions/hour processed with zero dropped events",
      "Sub-200ms average decision latency under load",
      "Full structured audit log of every agent decision",
      "Automatic recovery from API timeouts without reprocessing",
      "Observable in your existing Prometheus/Grafana dashboards",
    ],
    whyNow: "Regulators are tightening requirements for AI-driven financial decisions. Every month your agent runs without proper audit trails and approval gates is a compliance risk. The agent works. The infrastructure to run it responsibly doesn't exist yet in your stack. That's what Hatch provides.",
  },
  {
    slug: "healthtech",
    number: "02",
    name: "Healthtech & Digital Health",
    tagline: "Clinical workflow agents that meet HIPAA requirements and stay running.",
    tags: "scheduling · clinical · HIPAA",
    description: "Patient scheduling, clinical routing, and documentation agents — stuck in staging because of HIPAA and audit requirements.",
    metaDescription: "How healthtech companies use Hatch to deploy patient scheduling, clinical routing, and documentation agents in production — HIPAA-compliant, with immutable audit trails and failure recovery.",
    heroSubtitle: "Your patient scheduling agent reduces no-shows by 30%. It handles rescheduling, sends reminders, and triages urgent requests. Your clinical team loves it. Your compliance team won't sign off. Hatch bridges that gap.",
    problem: [
      "Healthtech companies build AI agents for patient scheduling, clinical routing, triage, and documentation. These agents work well in development — clean patient data, predictable load, no regulatory scrutiny.",
      "Production in healthcare is different. The agent needs an immutable audit trail for every decision it makes. It needs to run in a HIPAA-compliant environment. It needs to fail gracefully when the EHR API is slow — without losing the patient's context or sending duplicate appointment confirmations.",
      "A patient scheduling agent that sends a reminder, fails mid-workflow, and then sends the same reminder again when it retries erodes patient trust. A clinical routing agent that makes a triage decision without logging the reasoning creates liability. These aren't model problems — they're infrastructure problems.",
      "Your platform team can run containers. They can't run an agent that makes clinical workflow decisions and needs to prove every step it took to a compliance auditor six months from now. The audit, retry, and approval infrastructure doesn't exist in standard Kubernetes tooling.",
    ],
    whatHatchHandles: [
      "HIPAA-grade immutable audit logging — every agent decision is recorded with full context and cannot be modified after the fact",
      "Step-level failure recovery — when an EHR API times out, the agent resumes from exactly where it stopped, no duplicate messages",
      "Human approval gates — clinical decisions can require a nurse or doctor to sign off before the agent acts",
      "Patient context preservation — if a workflow fails mid-conversation, the patient's context is retained for seamless resume",
      "Autoscaling for appointment volume — handle 10,000 patients/day during open enrollment without provisioning manually",
      "Integration with existing compliance tooling — structured logs that feed into your audit and reporting systems",
    ],
    useCases: [
      {
        agent: "Patient scheduler",
        description: "Receives scheduling requests, verifies availability against the EHR, books appointment slots, sends confirmations, and handles rescheduling with full patient context preservation.",
        scale: "10,000+ patients/day with zero duplicate messages",
      },
      {
        agent: "Clinical triage agent",
        description: "Evaluates incoming patient requests, classifies urgency, routes to the appropriate clinical team, and documents every routing decision with reasoning for audit purposes.",
        scale: "Continuous triage across multiple care pathways",
      },
      {
        agent: "Documentation agent",
        description: "Processes clinical notes, extracts structured data, generates summaries for care teams, and maintains an audit trail of every extraction and transformation.",
        scale: "500+ clinical documents/day across specialties",
      },
    ],
    pocOutcome: "Take one patient communication flow — appointment reminders with rescheduling. Deploy it as a Hatch agent. In two weeks, see it running across real patient volume with a full HIPAA-compliant audit log and zero duplicate messages.",
    pocMetrics: [
      "10,000 patients/day processed with full audit trail",
      "Zero duplicate messages after workflow failures",
      "Complete HIPAA-compliant decision logging",
      "Automatic recovery from EHR API timeouts",
      "Observable in your existing monitoring dashboards",
    ],
    whyNow: "Patient expectations for digital communication are rising. Every week your scheduling agent sits in staging is another week of no-shows, missed appointments, and manual work your ops team handles by hand. The agent is built. The compliant infrastructure to run it is what's missing.",
  },
  {
    slug: "insurtech",
    number: "03",
    name: "Insurtech",
    tagline: "Claims and quoting agents that recover from failures and leave a paper trail.",
    tags: "claims · quoting · underwriting",
    description: "Claims processing, quoting, and underwriting agents — built but can't run reliably at production volume.",
    metaDescription: "How insurtech companies use Hatch to run claims processing, quoting, and underwriting agents in production — with multi-carrier API recovery, approval gates, and structured audit trails.",
    heroSubtitle: "Your quoting agent pulls rates from six carriers, compares coverage, and generates a recommendation in seconds. In a demo. In production, carrier APIs time out, rate structures change mid-session, and you need a paper trail for every decision. Hatch handles all of it.",
    problem: [
      "Insurtech companies build agents for quoting, claims processing, and underwriting. These agents pull data from multiple carriers, apply complex rules, and generate recommendations. In demo environments, everything works because APIs respond quickly and data is clean.",
      "Production insurance workflows are different. Carrier APIs time out unpredictably. Rate structures change mid-session. A quoting agent that fails halfway through a multi-carrier comparison and retries from scratch wastes minutes of API calls and may return inconsistent results. A claims agent that processes a payout without proper approval creates regulatory liability.",
      "Insurance is a regulated industry. Every decision your agent makes — every quote it generates, every claim it processes, every underwriting recommendation — needs a structured, auditable record. Not a log file. A queryable audit trail that your compliance team can review and your regulators can inspect years later.",
      "Your engineering team built the agent. They can't build the infrastructure to run it at scale, recover from carrier API failures gracefully, enforce human approval before payouts, and satisfy your compliance requirements. That's an ops problem, not a model problem.",
    ],
    whatHatchHandles: [
      "Multi-carrier API failure recovery — when one carrier API times out, the agent retries that specific call without restarting the entire quote comparison",
      "Human approval gates before payouts — claims agents pause and wait for adjuster approval before triggering disbursements",
      "Structured audit trails — every quote generated, every claim decision, every underwriting recommendation is logged with full reasoning",
      "Rate consistency — if a carrier's rates change mid-session, the agent detects the inconsistency and flags it rather than silently using stale data",
      "Volume-based autoscaling — handle enrollment periods with 10x normal quote volume without manual intervention",
      "Regulatory retention — audit logs retained for the full regulatory period, structured for compliance reporting",
    ],
    useCases: [
      {
        agent: "Multi-carrier quote engine",
        description: "Receives quote requests, pulls rates from six carrier APIs in parallel, compares coverage options, ranks by price and fit, and delivers recommendations — recovering gracefully when individual carriers are slow or down.",
        scale: "500+ quote requests/day across multiple carriers",
      },
      {
        agent: "Claims processor",
        description: "Ingests claims from the portal, extracts relevant fields, validates documents, runs underwriting rules, and triggers payouts — with mandatory human approval before any disbursement.",
        scale: "200+ claims/day with full audit trail",
      },
      {
        agent: "Underwriting agent",
        description: "Evaluates applications against underwriting criteria, pulls data from multiple sources, generates risk assessments, and produces structured recommendations for underwriters to review.",
        scale: "Continuous processing across all product lines",
      },
    ],
    pocOutcome: "Take your existing quoting agent. Deploy it on Hatch. In two weeks, see it completing multi-carrier quotes at production volume, recovering from API failures, and logging every decision for compliance review.",
    pocMetrics: [
      "500 quote requests/day across multiple carriers",
      "Automatic recovery from carrier API timeouts",
      "Full structured audit log of every quote and decision",
      "Human approval gates enforced before payouts",
      "Zero inconsistent quotes from stale carrier data",
    ],
    whyNow: "Insurance regulators are increasing scrutiny of AI-driven decisions. Competitors with production agents are quoting faster and processing claims with lower operational cost. Every month your agent stays in staging is lost premium volume and growing compliance risk.",
  },
  {
    slug: "logistics",
    number: "04",
    name: "Logistics & Supply Chain",
    tagline: "Shipment exception agents that scale to 10,000 events a day without breaking.",
    tags: "exceptions · routing · carrier ops",
    description: "Exception handling, route optimization, and carrier operations agents — built but can't handle production event volume.",
    metaDescription: "How logistics companies use Hatch to run shipment exception handling, route optimization, and carrier ops agents in production — with real-time scaling, failure recovery, and human escalation.",
    heroSubtitle: "Your exception handling agent catches shipment delays, reroutes packages, and notifies customers before they notice. It works on 50 test events. It breaks at 5,000. Hatch gives it the infrastructure to handle 10,000+ events per day reliably.",
    problem: [
      "Logistics companies build AI agents for shipment exception handling, route optimization, carrier selection, and customer notification. These agents work in test environments with controlled event volumes and predictable API responses.",
      "Real-time logistics operates differently. When a container is delayed at port, your exception handling agent needs to replan downstream deliveries, notify affected customers, update carrier manifests, and adjust warehouse receiving schedules — all within minutes. If it fails halfway through, it can't retry from the beginning. The customer has already been notified. The carrier manifest has already been updated. It needs to resume from exactly where it stopped.",
      "At 50 events per day, failures are manageable. At 5,000, they compound. An agent that drops 2% of exception events means 100 unhandled shipment issues per day. An agent that handles exceptions but can't escalate ambiguous cases to a human operator creates downstream chaos when edge cases slip through.",
      "Your ops team runs Kubernetes. They manage microservices. But an agent that makes real-time routing decisions, talks to carrier APIs, handles 10,000 exception events per day, and needs human escalation for edge cases is a different kind of workload entirely.",
    ],
    whatHatchHandles: [
      "Event-driven autoscaling — scale from 3 to 300 instances based on exception queue depth, handling peak volumes without manual provisioning",
      "Step-level resume — if a rerouting workflow fails after customer notification but before carrier update, it resumes from the carrier update step",
      "Human escalation gates — ambiguous exceptions are routed to human operators with full context, not silently handled by the agent",
      "Real-time observability — see every exception being processed, every decision being made, every escalation in your existing dashboards",
      "Carrier API failure handling — when a carrier's API is down, the agent queues that specific update and continues processing other steps",
      "Zero dropped events — every exception event is tracked from ingestion to resolution, with alerting if any event stalls",
    ],
    useCases: [
      {
        agent: "Shipment exception handler",
        description: "Detects shipment delays and exceptions from tracking feeds, classifies severity and impact, resolves automatically where possible, and escalates to human operators for ambiguous cases — with full context.",
        scale: "10,000+ exception events/day with sub-5-minute response",
      },
      {
        agent: "Route optimizer",
        description: "Continuously monitors delivery routes, detects deviations and delays, recalculates optimal paths, and pushes updated routes to drivers — recovering gracefully when traffic or mapping APIs are slow.",
        scale: "Continuous optimization across all active routes",
      },
      {
        agent: "Carrier ops agent",
        description: "Manages carrier communications, updates manifests, handles rate negotiations, and coordinates pickup schedules — with structured logging of every carrier interaction.",
        scale: "500+ carrier interactions/day across multiple providers",
      },
    ],
    pocOutcome: "Take your existing delay notification or exception handling workflow. Deploy it as a Hatch agent. In two weeks, see it handling real exception volume autonomously, with human escalation for edge cases and full observability.",
    pocMetrics: [
      "1,000+ shipment exceptions/day handled autonomously",
      "Sub-5-minute response time from detection to resolution",
      "Human escalation for edge cases with full context",
      "Zero dropped exception events",
      "Observable in your existing monitoring dashboards",
    ],
    whyNow: "Customer expectations for delivery communication are at an all-time high. Every unhandled shipment exception is a customer service call, a negative review, or a lost customer. Your agent handles these exceptions better than your manual process. It just needs infrastructure that can keep up with real-world event volume.",
  },
  {
    slug: "saas",
    number: "05",
    name: "B2B SaaS & Dev Platforms",
    tagline: "A standard runtime for every internal agent your engineering team ships.",
    tags: "internal tooling · dev agents",
    description: "Internal tooling and developer-facing agents — every team builds their own, no standard way to run them.",
    metaDescription: "How B2B SaaS companies use Hatch as a standard runtime for internal AI agents — support triage, code review, incident response — with unified observability and failure recovery.",
    heroSubtitle: "Your engineering team has built six internal agents. Support triage. Code review. Incident response. Each one was built by a different team, deployed differently, and breaks in its own unique way. Hatch gives them all a standard runtime.",
    problem: [
      "B2B SaaS companies are building internal AI agents faster than they can operationalize them. The support team built a triage agent. The platform team built an incident responder. The data team built a pipeline monitor. The security team built an anomaly detector. Each agent was built by a different team, in a different language, with a different deployment strategy.",
      "There's no standard runtime. No shared observability. No consistent way to handle failures, approvals, or audit trails. When the support triage agent goes down, the team that built it is the only team that can fix it — and they've moved on to other projects. The incident responder runs on a cron job that nobody monitors. The pipeline monitor has no retry logic and silently drops failures.",
      "This isn't a model problem or a deployment problem. It's a platform problem. Every engineering team in your company is reinventing the same infrastructure: retry logic, failure recovery, structured logging, human escalation. They're all solving it differently, and none of them are solving it well.",
      "You need a platform-level answer. A runtime that any team can deploy agents to, that your DevOps team manages with standard tooling, and that gives you unified visibility across every agent running in your infrastructure. Not another framework. A runtime.",
    ],
    whatHatchHandles: [
      "Unified runtime — every agent, regardless of language or team, runs on the same infrastructure with the same primitives",
      "Standard failure handling — step-level retry and resume, consistent across all agents, managed by DevOps not by each individual team",
      "Shared observability — every agent's metrics, logs, and status visible in a single dashboard, not scattered across team-specific tools",
      "Human escalation — any agent can pause and wait for human input, with configurable approval workflows per team",
      "DevOps-managed — your platform team manages all agents with kubectl and Helm, no per-agent deployment expertise required",
      "Self-service deployment — teams deploy agents by writing a hatch.yaml, not by building custom infrastructure",
    ],
    useCases: [
      {
        agent: "Support triage agent",
        description: "Pulls new tickets from the queue, classifies severity and category, routes to the correct team, and sends initial acknowledgments — with automatic escalation when the agent's confidence is low.",
        scale: "All incoming support tickets, continuous processing",
      },
      {
        agent: "Incident responder",
        description: "Monitors alerting systems, correlates related alerts, creates incident channels, pulls relevant runbooks, and escalates to on-call engineers with full context.",
        scale: "Real-time processing across all production alerts",
      },
      {
        agent: "Code review agent",
        description: "Analyzes pull requests for security issues, style violations, and potential bugs, posts structured reviews, and escalates critical findings to senior engineers for approval.",
        scale: "All pull requests across the engineering org",
      },
    ],
    pocOutcome: "Take one internal agent — your support triage bot, your incident responder, whatever is closest to production. Deploy it on Hatch. In two weeks, see it running with proper failure recovery, observability in your existing dashboards, and management by your DevOps team — not the team that built it.",
    pocMetrics: [
      "Agent running in production, managed by DevOps with kubectl",
      "Failure recovery without manual intervention",
      "Metrics visible in your existing Prometheus/Grafana dashboards",
      "Human escalation working for low-confidence decisions",
      "Deployment documented for other teams to follow the same pattern",
    ],
    whyNow: "Every month, another team in your company builds another agent with another bespoke deployment. The operational burden compounds. Establishing a standard runtime now means every future agent deploys the same way, fails the same way, and is observable the same way. The earlier you standardize, the less migration you do later.",
  },
  {
    slug: "legaltech",
    number: "06",
    name: "Legal Tech & Compliance",
    tagline: "Contract review agents with human approval gates and immutable audit trails.",
    tags: "contracts · review · audit trail",
    description: "Contract analysis, document review, and compliance agents — built but can't satisfy audit and approval requirements.",
    metaDescription: "How legal tech companies use Hatch to run contract review, document analysis, and compliance agents in production — with human approval gates, immutable audit trails, and 7-year retention.",
    heroSubtitle: "Your contract review agent extracts clauses, flags risks, and suggests redlines faster than a junior associate. But your general counsel won't approve it for production use. The issue isn't accuracy — it's accountability. Hatch provides the accountability infrastructure.",
    problem: [
      "Legal tech companies build AI agents for contract review, document analysis, compliance monitoring, and due diligence. These agents are accurate — often more consistent than junior associates at identifying non-standard clauses, missing provisions, and potential risks.",
      "The blocker isn't accuracy. It's accountability. Every decision the agent makes needs to be traceable. When it flags a non-compete clause as high-risk, your lawyers need to see exactly why — what it read, what rules it applied, what it considered, and what it decided. When it suggests a redline, the reasoning must be auditable. Not in six months. Now, and for the next seven years.",
      "Before the agent takes any action on a contract — before it sends a summary, before it flags a risk, before it suggests a redline — a human needs the option to review and approve. Not every time, necessarily. But the gate needs to exist. The workflow needs to support it. And every approval or override needs to be logged immutably.",
      "Your engineering team built the agent. They didn't build the approval workflow, the immutable audit trail, the 7-year retention policy, or the infrastructure to run it across 500 contracts a week without losing state when something fails halfway through a review.",
    ],
    whatHatchHandles: [
      "Immutable audit trails — every agent decision, every clause it flagged, every risk it assessed is logged permanently with full reasoning and cannot be altered",
      "Human approval gates — lawyers review and approve agent recommendations before any action is taken, with the approval itself logged",
      "7-year retention — audit logs structured and retained for the full regulatory period, queryable for compliance reviews",
      "Step-level failure recovery — if the agent fails mid-review on contract 247 of 500, it resumes from contract 247, not contract 1",
      "Structured decision logging — not just what the agent decided, but why — the clauses it read, the rules it applied, the confidence levels",
      "Volume scaling — handle due diligence surges (500+ contracts in a week) without manual infrastructure provisioning",
    ],
    useCases: [
      {
        agent: "Contract reviewer",
        description: "Ingests contracts from the document queue, extracts clauses and key terms, assesses risks against policy rules, and generates structured review summaries for counsel — with mandatory lawyer approval before any external communication.",
        scale: "500+ contracts/week during due diligence periods",
      },
      {
        agent: "Compliance monitor",
        description: "Continuously monitors regulatory changes, compares against existing contract obligations, flags potential compliance gaps, and generates structured reports for the legal team.",
        scale: "Continuous monitoring across all active contracts",
      },
      {
        agent: "Due diligence agent",
        description: "Processes document rooms during M&A, extracts key provisions, identifies risks and liabilities, and produces structured summaries — with full audit trail of every document reviewed and every risk flagged.",
        scale: "1,000+ documents during due diligence sprints",
      },
    ],
    pocOutcome: "Take your contract analysis agent. Deploy it on Hatch. In two weeks, see it processing contracts with clause extraction, risk flagging, and lawyer escalation — with a full immutable audit log of every agent decision.",
    pocMetrics: [
      "500 contracts/week processed with full audit trail",
      "Lawyer approval gates enforced before external actions",
      "Immutable decision logs with complete reasoning",
      "Automatic recovery from failures without reprocessing",
      "7-year retention policy configured and active",
    ],
    whyNow: "AI regulation is accelerating. The EU AI Act, SEC guidance on AI in financial services, and emerging state-level regulations all require explainability and audit trails for AI-driven decisions. Building the accountability infrastructure now means your agents are compliant before the regulations are enforced, not after.",
  },
];

export const faqItems = [
  {
    question: "Do we need to have an agent already built?",
    answer: "Yes. Hatch is not an agent-building platform. We take agents your team has already built — in Python, TypeScript, or any language — and give them the infrastructure to run reliably in production. If you don't have an agent yet, we're not the right fit.",
  },
  {
    question: "We're already on Kubernetes. How does this fit in?",
    answer: "Hatch runs on your existing Kubernetes cluster. It's not a separate platform — it's a runtime layer that your DevOps team manages with kubectl, Helm, and the tools they already know. We add agent-specific primitives: step-level retry, human approval gates, structured audit logs, and autoscaling based on agent workload metrics.",
  },
  {
    question: "What happens when an agent fails mid-workflow?",
    answer: "Hatch tracks agent progress at the step level. When a failure occurs — an API timeout, a model error, a resource limit — the agent stops, logs the failure with full context, and resumes from the last successful step when the issue is resolved. No reprocessing. No lost state.",
  },
  {
    question: "How is this different from just running agents on AWS or GCP?",
    answer: "You can run containers on AWS. You can't run agents. Agents make decisions, fail mid-workflow, need human approval, and require structured audit trails. AWS gives you compute. Hatch gives you the runtime primitives that make agent workloads production-grade — retry, resume, approval gates, observability, and autoscaling based on agent-specific metrics.",
  },
  {
    question: "Can you run this in our private cloud or on-premises?",
    answer: "Yes. Hatch deploys anywhere Kubernetes runs — AWS, GCP, Azure, on-premises, or air-gapped environments. The enterprise tier includes on-prem deployment support and dedicated infrastructure configuration.",
  },
  {
    question: "What does the 2-week PoC actually produce?",
    answer: "A single agent, running in production on Hatch, handling real workload. You get a deployed agent with step-level observability, failure recovery, and audit logging — plus a written report covering performance metrics, failure handling, and a recommended path to full platform deployment.",
  },
];
