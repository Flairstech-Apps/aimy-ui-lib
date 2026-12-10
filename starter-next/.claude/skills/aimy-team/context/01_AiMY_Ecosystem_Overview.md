# AiMY Ecosystem — Overview

## Company

**Company:** FlairsTech
**Headquarters:** Montreal, Canada (with global operations across North America, Middle East, and beyond)
**Type:** Technology-Driven Managed Services Provider (MSP)
**CEO:** Rami Fahim

**What FlairsTech does:**
FlairsTech is a managed services provider that combines human talent with proprietary AI tooling to deliver operational services across customer experience, technical support, HR, sales, quality assurance, and software development. Their model is built around AI-augmented teams — human specialists supported by AI helpers — rather than AI replacing humans. They serve enterprise clients across industries including travel, healthcare, fintech, telecom, and automotive.

**Key company metrics:**
- 100% boost in customer satisfaction reported by clients
- 98% knowledge retrieval accuracy
- 80% reduction in data entry efforts
- 3x more audits performed since adopting AiMY QA
- 95% client retention rate

---

## The AiMY Ecosystem

**AiMY** stands for "Artificial Intelligence MY [Service]." It is FlairsTech's suite of proprietary AI helpers — originally built to power their own internal managed services operations, now being packaged and positioned as a productized ecosystem for external enterprise clients.

The AiMY Ecosystem is a family of AI-first products that share a common brand, design system, navigation shell, and underlying AI infrastructure. All products communicate with each other and are designed to work as an integrated platform rather than standalone tools.

**Core philosophy:** AI empowers humans to make quicker decisions and provide better services — it does not replace them. Every AiMY product is designed to augment human performance, not automate humans out.

**Current stage:** Active internal use at FlairsTech, in the process of being packaged for sale to external enterprise clients.

---

## Products

### AiMY Knowledge
**Domain:** Knowledge Management
**Tagline:** AI-powered platform for knowledge management, automation, and smart insights.
**Description:** A conversational AI platform that gives teams instant access to internal knowledge bases, documentation, and policies. Users query it naturally and get accurate, sourced answers. It feeds contextual knowledge into other AiMY products.
**Primary Users:** Support agents, HR teams, internal employees needing access to company knowledge, and any AiMY product that needs contextual grounding.
**Key Capabilities:**
- Conversational AI search over internal knowledge bases
- Smart query suggestions surfaced from common questions
- Integration with AiMY Connect, Talent, QA, and Sales to provide contextual knowledge across the ecosystem
- Collections and categorization of knowledge sources

---

### AiMY Talent
**Domain:** HR and Talent Acquisition
**Description:** An AI-assisted recruiting platform that helps recruiters find, screen, match, shortlist, and evaluate candidates. Uses AI to rank applicants against job requirements, surface recruiter notes, and track candidates through the hiring pipeline.
**Primary Users:** Recruiters, HR managers, talent acquisition teams.
**Key Capabilities:**
- AI-assisted candidate search with match percentage scoring (e.g. "Great Match 82%")
- Multiple AI modes: Predictive, Screened, Matched, Ranked, Shortlisted, AI-Assisted
- Candidate profiles with LinkedIn, CV download, professional summary, work experience, education, skills
- Recruiter notes panel with interview status, client/technical acceptance tags
- Collections for shortlisted candidates, interview feedback, offers sent
- Ticket-based workflow (e.g. "working on ticket #13821 for a Project Manager")

---

### AiMY Connect
**Domain:** Customer Experience and Support
**Description:** A full CX platform for managing customer support across channels including chat, email, phone, and tickets. Includes an agent-facing live conversation view and an admin analytics view. An AI Copilot assists agents in real time with smart summaries, sentiment detection, and recommended actions.
**Primary Users:** Support agents, CX supervisors, contact center admins.
**Key Capabilities:**
- Tickets queue with priority levels (Critical, Medium, Low), sentiment tags (Frustrated, etc.), and wait time indicators
- Live conversation interface with AI-generated smart summaries
- AiMY Copilot panel with Insights and Chat tabs
- Recommended actions with AI reasoning (e.g. "Process refund — order cancelled within 30 days")
- Customer profile panel with sentiment history, latest threads, and contact details
- Human-to-AI and AI-to-human handoff ("Handoff to AiMY" button)
- Bot escalation logic with queue position awareness

---

### AiMY Sales
**Domain:** Sales and Marketing Intelligence
**Description:** A sales intelligence platform that helps sales and business development teams research prospects, track outreach status, and surface detailed contact and company information through AI-assisted search.
**Primary Users:** Sales representatives, business development managers, account managers.
**Key Capabilities:**
- AI-assisted prospect discovery and research
- Detailed prospect profiles (name, company, founding year, location, phone, email, LinkedIn, background summary)
- Outreach status tracking ("Contacted" badge)
- Shared navigation and shell with AiMY Talent
- Conversational interface for querying prospect data

---

### AiMY Analytics
**Domain:** Analytics and Reporting
**Status:** Deprecated — functionality has been absorbed into AiMY QA, which now handles performance analytics, reporting, and insights across the ecosystem.
**Note:** The Analytics entry still appears in the navigation and logo system but is no longer being actively developed as a standalone product. Do not design new features or screens for AiMY Analytics. Direct any analytics-related work to AiMY QA instead.

---

### AiMY QA
**Domain:** Quality Assurance and Performance Analytics
**Full name:** AiMY Quality Assurance
**Description:** An AI-powered performance analytics platform used by QA teams and operations managers to monitor agent performance, audit interactions, and surface quality insights. It audits phone calls, emails, chats, and tickets against customizable checklists and generates data-backed scores for every interaction.
**Primary Users:** QA analysts, QA managers, team leads, operations admins.
**Key Capabilities:**
- Response time and resolution time metrics with target benchmarks and trend indicators
- Sentiment analysis breakdown (Positive, Neutral, Negative with percentage changes)
- Ticket evaluation scoring (pass/fail percentages, donut chart visualization)
- AI Insights panel with proactive anomaly detection and performance pattern alerts
- Agent detail performance with KPI scoring across multiple behavioral dimensions
- Quality Score trend chart over time
- Tabs for Overview, Agent Performance, Quality Analysis, Reports
- Chat-based querying of QA data (e.g. "how many SLA breaches occurred this week?")
- Call transcription (not recording) for compliance-safe auditing
- Export of reports for any time duration

---

## Ecosystem Integration

All AiMY products share:

- A **unified navigation shell** with a top bar listing all products (Connect, Knowledge, Analytics, Talent, QA, Sales) plus Zendesk integration
- A **shared user identity and profile system** with avatar, role label, and notifications
- A **single AI layer** referred to as "AiMY" or "AiMY Copilot" that operates across all products
- **Cross-product data flow:**
  - AiMY Knowledge feeds contextual answers into Connect, Talent, QA, and Sales
  - AiMY Connect generates interaction data consumed by AiMY QA for auditing
  - AiMY Talent and AiMY Sales share a common navigation and sidebar shell
  - AiMY QA draws on data from Connect and Knowledge to score and analyze interactions

---

## Market and Positioning

- **Current stage:** Active internal use at FlairsTech, powering their managed services delivery
- **Future stage:** Packaged and sold as an enterprise ecosystem to external enterprise clients
- **Target market:** Mid to large enterprises needing AI-assisted operations across HR, CX, Sales, QA, and Knowledge domains — particularly in sectors like contact centers, technical support, and enterprise services
- **Differentiator:** All products are AI-native, tightly integrated, share a unified brand and UX language, and are proven in real operational conditions before reaching clients

---

## Notes for Claude

- When working on any AiMY product, treat it as part of this ecosystem. It shares the design system, navigation shell, and AI layer described above.
- Cross-product consistency is a priority. Design or UX decisions in one product should not conflict with established patterns in others.
- The ecosystem is actively evolving. New features, flows, and products may be added.
- Always refer to the shared design system document when making visual or component decisions.
- The tone across all products is professional, AI-forward, and human-centered. Never suggest solutions that feel cold, robotic, or that sideline the human element.
- AiMY is always spelled with a capital A, lowercase i, capital M, capital Y.
