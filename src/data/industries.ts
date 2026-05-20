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
      "When the Experian API returns a 429 during a batch credit pull, your agent's Kafka consumer has already committed the offset. The retry logic reprocesses the entire partition — not just the failed record. The loan applicant gets two credit inquiries. Your credit bureau contract charges per pull. At 500 applications a day, this is not a corner case; it's a weekly incident that your on-call rotation handles manually because nobody built idempotent retry into the original agent.",
      "Fraud detection agents fail in a different way. Your model runs a gRPC call to the feature store, scores the transaction, and writes the decision to Postgres. If the Postgres write times out after the score is computed, the agent has no safe default: retry risks a duplicate block, skip risks letting fraud through. Without step-level state persistence, every agent implements this logic from scratch — usually wrong, usually discovered in a production incident at 2am.",
      "Your compliance team needs a queryable audit trail before they'll sign off on any agent that touches a credit decision. Not stdout logs aggregated in CloudWatch — structured records with the input payload, the model version, the rules applied, the confidence score, and the final decision, all keyed to the application ID and timestamped to the millisecond. Building that on top of a vanilla Kubernetes deployment takes weeks and is never quite complete enough to satisfy an examiner.",
    ],
    whatHatchHandles: [
      "Hatch persists agent state to a write-ahead log after each step. If the Experian API call at step 2 succeeds but the Postgres write at step 3 fails, the agent resumes from step 3 on restart with the bureau data already in context — the credit pull is not retried, the applicant gets one inquiry, and the partition offset is only committed after the full workflow completes.",
      "Kafka consumer groups are managed by Hatch's autoscaler, which reads lag on the transaction topic and scales agent replicas from 2 to 200 based on queue depth — not CPU. During Friday afternoon spikes, new pods are warm within 90 seconds. When lag clears, they scale back down. No HPA tuning, no manual intervention.",
      "Every agent decision is written to an append-only audit log: input payload hash, step-by-step execution trace, model version and inference ID, rule evaluations with pass/fail, and final output. The log is queryable by application ID, agent version, decision outcome, or time range. Your compliance team gets read-only access to a structured API, not a request to your data eng team.",
      "Human approval gates are modeled as durable pause points. When a fraud score exceeds a threshold, the agent writes a review record, pauses, and sends a Slack notification to your fraud ops queue. The workflow resumes only when an analyst calls the approval endpoint — with their user ID and timestamp logged. Timeouts escalate automatically. The agent does not poll; it waits on a durable signal.",
    ],
    useCases: [
      {
        agent: "Transaction monitor",
        description: "Consumes from a Kafka topic of raw transactions, calls a gRPC feature store for velocity and identity signals, runs the fraud model, writes the decision to Postgres with full provenance, and publishes a block or clear event back to the transaction topic. Ambiguous scores route to a human review queue with the full feature vector attached.",
        scale: "10,000+ transactions/hour with sub-200ms decision latency",
      },
      {
        agent: "Credit decisioning agent",
        description: "Pulls loan applications from an SQS queue, calls Experian and TransUnion sequentially with idempotent retry, runs underwriting rules against the bureau response, and writes a structured approval or denial with full reasoning to the origination system. Bureau calls are deduplicated by application ID so partial failures never trigger double pulls.",
        scale: "500+ applications/day across multiple lending products",
      },
      {
        agent: "Compliance monitor",
        description: "Subscribes to a CDC stream from the transaction database, evaluates each settled transaction against OFAC, BSA, and internal policy rules, writes structured violation records with severity and rule reference to a compliance sink, and generates daily PDF reports for your BSA officer with no manual data wrangling.",
        scale: "Continuous monitoring across all transaction types",
      },
    ],
    pocOutcome: "Take your existing fraud detection or credit decisioning agent — the one that's built but stuck in staging. Deploy it on Hatch. In two weeks, it processes real transaction volume with idempotent Kafka consumption, step-level state recovery, and a compliance-ready audit log queryable by your team.",
    pocMetrics: [
      "10,000 transactions/hour processed with zero duplicate decisions from retry",
      "Sub-200ms p99 decision latency measured under sustained load with queue autoscaling active",
      "Full structured audit log queryable by application ID, agent version, and decision outcome",
      "Automatic step-level recovery from bureau API failures — no partition reprocessing, no double credit pulls",
    ],
    whyNow: "The CFPB's proposed rule on automated decision systems requires adverse action notices that reference the specific factors an AI model used — not a generic 'credit score too low.' Your agent already computes those factors. If they're not in an auditable, structured log tied to each decision, you're building the logging infrastructure under regulatory pressure, not before it. The OCC's model risk guidance (SR 11-7) applies to credit models regardless of whether a human or an agent makes the call.",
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
      "EHR APIs are not reliable. When your scheduling agent calls Epic's FHIR endpoint to confirm a slot and gets a 503, the standard retry sends the same POST twice. Epic's /Appointment endpoint is not idempotent by default — the patient gets booked twice, receives two confirmation SMS messages, and your ops team spends 20 minutes untangling it. Multiply that by open enrollment volume — 10,000 patients in a week — and you have a dedicated ops queue just for scheduling de-duplication.",
      "Clinical triage agents have a harder failure mode. The agent reads a patient message, classifies urgency as 'non-urgent,' and routes it to a 48-hour callback queue. If the classification was wrong and the patient deteriorates, your liability exposure depends entirely on whether you can prove what the agent read, what features it extracted, what model version ran, and why it scored the case as non-urgent. A CloudWatch log with 'routed to queue: standard' does not satisfy that standard.",
      "PHI handling in agent workflows creates a specific infrastructure problem that HIPAA's technical safeguards section (45 CFR §164.312) forces you to solve before production: every system that touches PHI must have access controls, audit controls, integrity controls, and transmission security. Your agent's context window contains PHI for the duration of each workflow. If the process crashes and the context is serialized to a message queue or a Redis key without encryption at rest, you have a reportable breach vector — not a theoretical one.",
    ],
    whatHatchHandles: [
      "Hatch makes all EHR writes idempotent by keying each step to a workflow ID and a step index. The Epic FHIR POST at step 3 carries a client-request-id derived from the workflow ID. If the agent retries step 3 after a timeout, Epic returns the existing appointment rather than creating a new one. The patient receives exactly one confirmation. The idempotency key is stored in the WAL so it persists across process restarts.",
      "Agent context containing PHI is encrypted at rest using AES-256 before serialization to the workflow state store. In-transit communication between agent steps uses mTLS. Access to workflow state is gated by IAM role — your agent's service account gets read/write; your compliance team's role gets read-only. Every access to a workflow record containing PHI is logged with the principal, timestamp, and fields accessed.",
      "Immutable audit logs record every agent action at the step level: the input received, the classification applied, the model version and inference ID, the routing decision, and the timestamp. Logs are written to an append-only store (S3 with Object Lock or equivalent) with a retention policy you configure. When a patient's case is reviewed six months later, you pull the full execution trace by patient ID in under a second.",
      "Human approval gates pause the workflow at a configured step — before sending a clinical recommendation, before routing to a high-acuity queue — and wait for a nurse or care coordinator to act on a task in your existing care management system via webhook. The approval is logged with the approver's ID. If no approval arrives within the configured SLA, the workflow escalates to the next tier. The agent never silently times out.",
    ],
    useCases: [
      {
        agent: "Patient scheduler",
        description: "Receives scheduling requests from an inbound webhook, calls Epic FHIR to check availability, books the slot with an idempotent client-request-id, sends a single confirmation via your SMS gateway, and handles rescheduling requests by canceling the existing appointment before booking a new one — so the EHR never shows duplicate bookings regardless of retry behavior.",
        scale: "10,000+ patients/day with zero duplicate messages",
      },
      {
        agent: "Clinical triage agent",
        description: "Reads patient messages from a HIPAA-compliant SQS queue, extracts structured urgency signals using a fine-tuned classification model, routes to one of four care pathways, and writes a structured triage record with full reasoning to your clinical data warehouse. Every routing decision is retained for 7 years and queryable by patient ID, model version, or triage outcome.",
        scale: "Continuous triage across multiple care pathways",
      },
      {
        agent: "Documentation agent",
        description: "Pulls clinical notes from the EHR after each encounter, runs NLP extraction for diagnoses, medications, and care plan items, writes structured data back to the FHIR record, and generates a care summary for the next provider. Each extraction step is logged with the source note ID and the extracted fields so any downstream error can be traced to its source.",
        scale: "500+ clinical documents/day across specialties",
      },
    ],
    pocOutcome: "Take one patient communication flow — appointment reminders with rescheduling. Deploy it as a Hatch agent. In two weeks, it runs across real patient volume with idempotent EHR writes, PHI-encrypted state, and an immutable HIPAA-compliant audit log of every agent action.",
    pocMetrics: [
      "10,000 patients/day processed with zero duplicate bookings or messages under simulated EHR API retry conditions",
      "PHI-at-rest encryption verified via independent audit of workflow state store — AES-256, key rotation configured",
      "Full step-level audit log queryable by patient ID and workflow version with sub-second retrieval",
      "Automatic recovery from Epic FHIR 503s with idempotent retry — no manual de-duplication queue needed",
    ],
    whyNow: "OCR enforcement of the HIPAA Security Rule has increased audit volume since 2023. The new HTI-1 rule (ONC, effective 2024) adds information blocking and algorithmic transparency requirements that apply to certified health IT using AI for clinical decision support. If your triage agent is making routing decisions that affect care access, it qualifies. Logging that satisfies HTI-1 transparency requirements is not optional — it's a condition of certification.",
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
      "Multi-carrier quoting agents fail in a specific pattern: the agent calls six carrier APIs in parallel, three respond in 400ms, two respond in 2 seconds, and one times out at 5 seconds. The agent retries the timeout. The carrier returns a rate — but it's from a stale rate table that was updated between the first call and the retry. The quote comparison is now internally inconsistent: five rates from the current table, one from 18 hours ago. The agent presents it as a valid comparison. The customer binds based on a rate that no longer exists. The carrier rejects the bind request.",
      "Claims agents create liability the moment they trigger a disbursement without a documented approval chain. State insurance regulations in most jurisdictions require that claim payments above a threshold be authorized by a licensed adjuster. An agent that calls your payment processor directly — even with accurate fraud detection — is operating outside your E&O coverage if the payment authorization is not logged with an adjuster's explicit approval. This is not a hypothetical; it's the specific question your outside counsel will ask after the first disputed payout.",
      "Workflow state is not durable in standard agent deployments. A claims agent processing document 47 of 200 in a due-diligence batch crashes when the document parser OOMs. On restart, the agent has no record of which documents it already processed — it starts from document 1. Documents 1 through 46 get processed twice: duplicate structured extractions written to the claims system, duplicate flags raised with adjusters, duplicate entries in the audit log. At 200 documents this is embarrassing. At 2,000 it corrupts your claims data.",
    ],
    whatHatchHandles: [
      "Hatch stamps each carrier API call with the rate-table version returned in the response header. Before presenting the final comparison, the agent validates that all six responses reference the same rate table version. If versions diverge — because one carrier returned a cached response — the stale call is retried with a cache-busting header and the comparison is rebuilt. The customer never sees a quote built from mixed rate tables.",
      "Hatch persists agent state to a write-ahead log after each document is processed, keyed by document ID and workflow run ID. If the parser crashes at document 47, the agent resumes from document 48 on restart. Document IDs already processed are in the WAL; the agent skips them. No reprocessing, no duplicate extractions, no corrupted claims data.",
      "Human approval gates on disbursements are enforced at the infrastructure level — not in application code that can be bypassed in a hot-fix. When a claims agent reaches the payout step, Hatch pauses the workflow and writes a pending-approval record. The workflow does not proceed until a licensed adjuster calls the approval endpoint with their credential token. The approval, the adjuster ID, the timestamp, and the claim amount are written to the immutable audit log. Payment processor calls are blocked until the approval record exists.",
      "Carrier API failures are isolated per carrier. When one carrier's endpoint returns 503, Hatch marks that carrier's step as failed, continues processing the remaining five, and queues a retry for the failed carrier with exponential backoff capped at your configured SLA window. The partial result is visible in the workflow dashboard. If the carrier does not recover within the SLA, the workflow escalates to a human with the five available rates and a flag indicating which carrier is down.",
    ],
    useCases: [
      {
        agent: "Multi-carrier quote engine",
        description: "Fans out rate requests to six carrier APIs in parallel over gRPC, validates rate-table version consistency across responses, ranks by price and coverage fit, and returns a structured comparison. Carrier failures are retried in isolation; the agent presents partial results with explicit flags rather than failing the entire quote on one carrier's outage.",
        scale: "500+ quote requests/day across multiple carriers",
      },
      {
        agent: "Claims processor",
        description: "Pulls claims from an SQS queue, calls the document parser, extracts structured fields, runs underwriting rules against a rules engine API, writes extractions to the claims database with workflow-run provenance, and blocks at the payout step until a licensed adjuster's approval is recorded via the approval webhook.",
        scale: "200+ claims/day with full audit trail",
      },
      {
        agent: "Underwriting agent",
        description: "Receives application submissions via a gRPC stream, calls third-party data providers (LexisNexis, ISO, internal actuarial APIs) with idempotent retry, runs the underwriting model, and writes a structured risk assessment with model version, input features, and output scores to the underwriting database for actuary review.",
        scale: "Continuous processing across all product lines",
      },
    ],
    pocOutcome: "Take your existing quoting agent. Deploy it on Hatch. In two weeks, it completes multi-carrier quotes at production volume with rate-table version validation, isolated carrier retry, and a compliance-ready audit log. Zero inconsistent quotes from mixed rate tables.",
    pocMetrics: [
      "500 quote requests/day with rate-table version consistency validated across all carrier responses",
      "Carrier API failures isolated — one carrier down does not fail the quote; partial results returned with explicit flags",
      "Full structured audit log of every quote: carrier responses, rate versions, ranking logic, and final recommendation",
      "Human approval gates enforced at infrastructure level before any disbursement — adjuster ID and timestamp logged immutably",
    ],
    whyNow: "NAIC's model bulletin on AI use in insurance (adopted by 20+ states as of 2024) requires that AI-driven underwriting and claims decisions be explainable and auditable. Several state insurance departments have begun requiring pre-filing of AI model documentation for personal lines. Carriers that can produce a step-level audit trace of every underwriting recommendation are clearing regulatory review in weeks; carriers that cannot are being asked to pause AI-driven decisioning until they can. The documentation burden lands on your ops team if you don't build the logging infrastructure now.",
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
      "Shipment exception workflows have a partial-execution problem that makes naive retry dangerous. When a container is flagged as delayed, your agent runs three sequential steps: notify the customer, update the carrier manifest via EDI, update the warehouse receiving schedule. If the EDI call at step 2 fails after step 1 completes, a retry from the beginning sends a second customer notification — 'your shipment is delayed' — for the same event. At 50 exceptions a day, your ops team catches this manually. At 5,000, you have hundreds of duplicate notifications and no visibility into which records are corrupt.",
      "Carrier API SLAs degrade predictably at the same time your exception volume spikes — during port disruptions, weather events, and peak season. FedEx and UPS tracking APIs have documented rate limits of 1,000 requests per minute per credential. When your exception agent scales from 10 to 100 concurrent workflows during a disruption event, it hits the rate limit within seconds, starts receiving 429s, and your exception queue backs up faster than the backpressure logic can drain it. Standard Kubernetes HPA doesn't know the difference between CPU load and carrier API rate limit exhaustion.",
      "Ambiguous exceptions — delayed customs clearance, damaged goods with unclear liability, carrier-lost versus warehouse-lost — require a human decision before any action is taken. An agent that autonomously reroutes a shipment with unclear liability exposes your company to carrier disputes and customer chargebacks. The handoff to a human needs to carry full context: the original exception event, every API call the agent made, every data point it retrieved, and the specific reason it couldn't resolve the exception automatically. Without structured escalation, your ops team receives a Slack message that says 'exception on order 8842' and has to reconstruct the context themselves.",
    ],
    whatHatchHandles: [
      "Hatch persists agent state after each step with the step index and a per-event idempotency key derived from the shipment ID and exception timestamp. When a retry fires, the agent checks the WAL: if step 1 (customer notification) is already marked complete for this idempotency key, it skips to step 2 without re-sending the notification. The customer receives exactly one message per exception event, regardless of how many times the workflow retries.",
      "Carrier API rate limits are managed by Hatch's rate-limit-aware scheduler. Each carrier credential is tracked with a rolling request counter. When the counter approaches the carrier's documented limit, the scheduler throttles new workflow starts for that carrier and queues them with priority ordering — high-severity exceptions first. The exception queue drains at the maximum sustainable rate without triggering 429s. No credential rotation hacks, no manual tuning during incidents.",
      "Human escalation workflows carry the full agent context as a structured payload: the raw exception event, each API call result, the confidence score for each candidate resolution, and the specific condition that triggered escalation. Your ops system receives a webhook with all of this structured data. The ops agent sees a task with everything they need to make a decision. When they act, their decision is posted back to the workflow via a webhook, logged with their user ID, and the agent resumes from the step after escalation. No reconstruction, no context loss.",
      "Event-driven autoscaling watches the exception topic lag on your Kafka cluster. When lag exceeds a configured threshold — indicating a disruption event — Hatch scales agent replicas up within 90 seconds. When lag clears, replicas scale down on a configured cooldown. The scaler is aware of carrier API rate limits and caps replica count to the maximum number of concurrent workflows the available credentials can sustain. You do not manually provision during port disruptions.",
    ],
    useCases: [
      {
        agent: "Shipment exception handler",
        description: "Consumes exception events from a Kafka topic, classifies by type and severity using a rules engine plus an LLM for ambiguous cases, executes the resolution workflow (customer notification via SES, carrier manifest update via EDI API, warehouse schedule update via REST), and escalates to an ops queue via webhook when confidence is below threshold — with the full execution trace attached.",
        scale: "10,000+ exception events/day with sub-5-minute response",
      },
      {
        agent: "Route optimizer",
        description: "Subscribes to a GPS event stream from driver devices, detects route deviations against a geofenced expected path, calls the routing API (Google Maps Platform or HERE) for recalculation, and pushes updated routes to driver devices via a mobile push gateway — with exponential backoff when the mapping API is slow and automatic escalation if the driver has been off-route beyond a configured threshold.",
        scale: "Continuous optimization across all active routes",
      },
      {
        agent: "Carrier ops agent",
        description: "Polls carrier tracking APIs on a per-shipment schedule derived from expected delivery window, detects status transitions, updates the internal shipment record, triggers downstream workflows (customer notification, billing events, returns processing), and writes a structured interaction log with carrier response payload, latency, and HTTP status for every API call.",
        scale: "500+ carrier interactions/day across multiple providers",
      },
    ],
    pocOutcome: "Take your existing delay notification or exception handling workflow. Deploy it as a Hatch agent. In two weeks, it handles real exception volume with idempotent step execution, carrier rate-limit-aware scaling, and structured escalation to your ops team — with zero duplicate customer notifications under retry conditions.",
    pocMetrics: [
      "1,000+ shipment exceptions/day handled with zero duplicate customer notifications — idempotency verified under forced-retry test conditions",
      "Carrier API rate limits respected under 10x load — no 429s, queue drains at maximum sustainable throughput",
      "Human escalation delivers full structured execution trace to ops system — no manual context reconstruction",
      "Kafka consumer lag drives autoscaling — replica count responds within 90 seconds of disruption event onset",
    ],
    whyNow: "OTIF (On-Time In-Full) penalties from major retailers — Walmart, Target, Amazon — are calculated automatically from carrier scan data. A shipment exception that goes unhandled for four hours because your agent queue is backed up is a direct deduction on your next invoice. The financial exposure from exception handling latency is calculable: your current manual SLA versus an automated sub-5-minute response, multiplied by your OTIF penalty rate. That number is why your ops director is asking for a production deployment, not another demo.",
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
      "The incident responder your SRE team built runs as a cron job that polls PagerDuty every 60 seconds, calls the Slack API to create a channel, and posts a message with runbook links. When PagerDuty's API is slow and the cron fires twice before the first run finishes, two incident channels are created for the same alert. The SRE team knows about this; they added a distributed lock in Redis to prevent it. The support triage agent your customer success team built has the same race condition — they don't know about it yet because ticket volume hasn't been high enough to trigger it in production.",
      "Observability across internal agents is either nonexistent or siloed. The incident responder emits metrics to a team-specific Datadog dashboard. The support triage agent logs to stdout captured by Fluentd into a log bucket that nobody monitors. The code review agent fails silently when the GitHub API rate-limits it — pull requests just don't get reviewed, and no alert fires. Your platform team has no single view of which agents are running, which are failing, and what the error rates are. Every incident is diagnosed by the team that built the specific agent.",
      "When an agent breaks and the team that built it has moved on, the operational cost surfaces suddenly. The support triage agent was built six months ago by two engineers who are now on a different product. It's been running on a Kubernetes Deployment with no health checks, no circuit breakers, and a hard-coded Slack webhook token that's about to expire. When it breaks — and it will, because the Linear API changed its pagination format in a recent update — the ops team is reverse-engineering undocumented application code under production pressure.",
    ],
    whatHatchHandles: [
      "Hatch enforces exactly-once execution per workflow invocation using a WAL-backed idempotency layer. PagerDuty alert IDs are used as workflow keys. If the cron fires twice for the same alert before the first run completes, the second invocation finds an in-progress record for that alert ID and exits without creating a duplicate channel. The distributed lock is built into the runtime, not re-implemented per agent.",
      "Every agent running on Hatch emits a standard set of metrics to your existing Prometheus endpoint: workflow start rate, completion rate, error rate by step, p50/p95/p99 step latency, and queue depth. These are the same metric names across every agent, so your existing Grafana dashboards work without per-agent configuration. One dashboard covers all six internal agents. Alerting rules are defined once at the platform level.",
      "Teams deploy agents by writing a hatch.yaml that declares steps, retry policy, approval gates, and autoscaling config. The hatch.yaml is reviewed by your DevOps team like any other infrastructure change. When the GitHub API changes its pagination format, the fix is a one-line change to the code and a standard deployment — not a debugging session into a bespoke deployment that only the original author understands. Your DevOps team can operate any agent on the platform without tribal knowledge.",
      "Human escalation is a first-class primitive available to every agent on the platform. The code review agent can pause before posting a critical security finding and wait for a senior engineer's approval via a Slack message with approve/reject buttons. The approval is handled by Hatch's signal API, logged with the approver's identity and timestamp, and the workflow resumes. The escalation pattern is identical across all agents — once your DevOps team understands it for one agent, they understand it for all of them.",
    ],
    useCases: [
      {
        agent: "Support triage agent",
        description: "Pulls new tickets from the Linear or Zendesk API, runs a classification model to assign severity and category, routes to the correct team queue, posts an initial acknowledgment via the Slack API, and escalates to a human when the model confidence is below threshold — with the full ticket content and classification reasoning attached to the escalation task.",
        scale: "All incoming support tickets, continuous processing",
      },
      {
        agent: "Incident responder",
        description: "Receives PagerDuty webhooks, deduplicates against in-flight workflows by alert ID, creates a Slack incident channel, posts relevant runbook links and recent deployment history, pages the on-call engineer via PagerDuty's acknowledge API, and writes an incident record to your internal ops database. Channel creation is idempotent — one channel per alert, regardless of webhook delivery count.",
        scale: "Real-time processing across all production alerts",
      },
      {
        agent: "Code review agent",
        description: "Subscribes to GitHub PR webhooks, calls the diff API, runs security and style analysis, posts structured review comments via the GitHub Reviews API, and pauses before posting critical findings to wait for a senior engineer's approval via a Slack interactive message. The approval is logged with the reviewer's GitHub identity. GitHub rate limits are handled with per-installation credential rotation.",
        scale: "All pull requests across the engineering org",
      },
    ],
    pocOutcome: "Take one internal agent — your support triage bot, your incident responder, whatever is closest to production. Deploy it on Hatch. In two weeks, it runs with idempotent execution, standard Prometheus metrics in your existing dashboards, and a deployment your DevOps team can operate without contacting the team that built it.",
    pocMetrics: [
      "Agent running in production under DevOps ownership — deployed via hatch.yaml, operated with kubectl, no tribal knowledge required",
      "Standard Prometheus metrics emitting to existing Grafana dashboards — workflow rate, error rate, p95 step latency",
      "Idempotency verified under duplicate-trigger test conditions — zero duplicate Slack channels, tickets, or PR comments",
      "Human escalation path tested end-to-end — approval logged with identity and timestamp, workflow resumed from correct step",
    ],
    whyNow: "Every month, another internal agent gets built with another bespoke retry mechanism and another team-specific observability setup. The compounding cost is not the agents themselves — it's the first production incident for each one, where an engineer who didn't build it has to diagnose it under pressure. If you standardize the runtime after building six agents, you have six migration projects. If you standardize now, the next twenty agents deploy the same way the first one did.",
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
      "During an M&A due diligence sprint, your agent processes a data room of 800 contracts over 72 hours. The document parser throws an OOM exception at contract 412. On restart, the agent has no record of which contracts it already processed — it starts from contract 1. Contracts 1 through 411 are processed a second time: duplicate risk flags written to the review database, duplicate summary emails sent to the deal team, duplicate entries in the audit log. The deal team now has two conflicting risk assessments for 411 contracts and no way to know which run's output to trust. The data room review is paused while your engineering team manually reconciles the duplicates under M&A timeline pressure.",
      "The accountability gap that keeps legal agents out of production is specific: when the agent flags clause 14.3 of a vendor agreement as non-standard, the reviewing lawyer needs to see exactly what text the agent read, which policy rule it applied, what the standard position is, what the deviation is, and what the agent recommended. Not a summary — the raw inputs, the rule reference, and the output, all in a queryable record tied to the contract ID and the agent version that processed it. If opposing counsel challenges the review six months after signing, 'the AI flagged it' is not a defensible answer without this trace.",
      "Law firms and legal departments operate under privilege and confidentiality obligations that create a specific infrastructure constraint: contract data cannot transit systems that are not covered by your information security policy. Most SaaS agent platforms process data in shared infrastructure. An agent that sends contract text to a multi-tenant LLM API endpoint, where the request is logged in a vendor's system under opaque retention policies, is a privilege risk your general counsel will not accept. The compute needs to be in your environment, or in a single-tenant environment you control.",
    ],
    whatHatchHandles: [
      "Hatch persists a completion record to the WAL after each contract is processed, keyed by document ID and workflow run ID. When the parser crashes at contract 412, the agent resumes from contract 413 on restart. Documents 1 through 411 are marked complete in the WAL; the agent skips them. No duplicate processing, no conflicting risk assessments, no manual reconciliation. The deal team gets one output per contract, from one run.",
      "Every agent action is written to an append-only audit log: the document ID, the page range processed, the clauses extracted with their raw text, the policy rule applied to each clause with its rule ID and version, the risk assessment with confidence score, and the recommended action. The log is written to S3 with Object Lock (WORM) and is queryable by document ID, clause type, risk level, agent version, or review date. Your legal team pulls the full reasoning trace for any flagged clause in under two seconds.",
      "Human approval gates are enforced before any output leaves the agent's workflow boundary. Before a contract summary is sent to the deal team, before a risk flag is escalated to outside counsel, a configured reviewer receives a task in your matter management system with the agent's proposed output and the full reasoning trace. Their approval is logged with their bar ID or user credential and timestamp. The agent's output does not reach any external system until the approval record exists in the WAL.",
      "Hatch deploys entirely within your cloud account or on-premises Kubernetes cluster. Contract text never leaves your environment. LLM inference calls go to a model endpoint you control — Bedrock in your AWS account, Azure OpenAI in your tenant, or a self-hosted model on GPU nodes in your cluster. Hatch does not proxy or log model requests. Your information security team audits the deployment like any other internal service.",
    ],
    useCases: [
      {
        agent: "Contract reviewer",
        description: "Ingests contracts from a document queue (S3 event or webhook), extracts text via a PDF parser running in a sidecar container, runs clause extraction and risk assessment against a versioned policy ruleset, writes a structured review record to your matter database with full reasoning, and pauses for lawyer approval before any output is sent to the deal team or external parties.",
        scale: "500+ contracts/week during due diligence periods",
      },
      {
        agent: "Compliance monitor",
        description: "Subscribes to a regulatory change feed (Thomson Reuters, Wolters Kluwer, or an internal feed), compares each regulatory update against the clause-level index of your active contract portfolio, flags contracts with potentially non-compliant provisions, and generates a structured report with contract ID, clause reference, regulatory citation, and recommended action — queryable by practice area or jurisdiction.",
        scale: "Continuous monitoring across all active contracts",
      },
      {
        agent: "Due diligence agent",
        description: "Processes data room documents in parallel across a configurable worker pool, extracts key provisions by document type (employment, IP assignment, customer, supplier), identifies liability caps, indemnification obligations, and change-of-control triggers, and produces a structured diligence summary keyed by document ID — with a complete WAL of every document processed so the M&A team knows exactly what was reviewed and when.",
        scale: "1,000+ documents during due diligence sprints",
      },
    ],
    pocOutcome: "Take your contract analysis agent. Deploy it on Hatch in your own cloud account. In two weeks, it processes contracts with clause extraction, risk flagging, and lawyer escalation — with an immutable, append-only audit log of every agent decision, queryable by your legal team, and zero data transiting external systems.",
    pocMetrics: [
      "500 contracts processed with zero duplicate outputs — idempotency verified by forcing parser failures at document 50, 150, and 300 in the test batch",
      "Full reasoning trace queryable by document ID and clause type — sub-2-second retrieval from append-only audit store",
      "Lawyer approval gate enforced before external transmission — approval logged with user credential and timestamp, verified by audit log inspection",
      "All LLM inference contained within your cloud account — no contract text transits external endpoints, verified by network egress audit",
    ],
    whyNow: "The EU AI Act classifies AI systems used for interpreting legal documents in high-risk categories that require conformity assessments, technical documentation, and human oversight mechanisms before deployment. Article 14 specifically requires that high-risk AI systems be designed to allow effective human oversight, including the ability to override outputs. If you deploy a contract review agent without a documented human approval mechanism and an audit trail that satisfies Article 17's record-keeping requirements, you are deploying a non-compliant system into a jurisdiction where enforcement began in 2025. Building the approval and logging infrastructure now is cheaper than a conformity assessment retrofit after the fact.",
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
