# AiMY Connect — Product Context

## Overview

**Domain:** Customer Experience and Support
**Product accent color:** Blue (#3369FF)
**Primary users:** Support agents, CX supervisors, contact center admins
**Design mode:** Both light and dark mode — dark mode is the primary production UI
**Figma file:** b2yAuQUN1y2JV5jzZfPyjE

AiMY Connect is a full omnichannel CX platform for managing customer support across chat, email, and phone calls. It has three distinct agent views (Chats, Emails, Calls) plus a Supervisor view. An AI Copilot panel is persistent across all views, providing smart summaries, customer profiles, and recommended actions in real time.

---

## File Structure

The Connect Figma file is organized as follows:

- **Research** — Email threading moodboard and visual research
- **Design** — All production screens: Wireframes, Agent Chats, Agent Chat Flow, Interactive Components, Agent Emails, Notifications System, Settings Pages, Supervisor, Agent Calls
- **Components** — Reusable interactive components, notification system components, navbar logos
- **Explorations** — Older iterations, A/B tests, personal settings explorations, @AiMY options, Supervisor explorations, Calls explorations
- **Crossover** — Talent cards used within Connect context
- **Focus Groups** — Focused design sprints for @AiMY options, Supervisor, and Calls

---

## Key Screens

### Shared Shell (All Views)
Every Connect screen shares:
- Top navigation bar with AiMY logo (bubble mark + wordmark), phone/call button with dropdown, product tabs (Connect active, Knowledge, Analytics, Talent, QA, Sales), notification bell, user avatar with name and role
- Left panel: Tickets Queue
- Center panel: Active conversation/content
- Right panel: AiMY Copilot (persistent)

### Tickets Queue (Left Panel)
- Header shows "Tickets Queue" with active ticket count badge
- Each ticket card shows: customer avatar + name, timestamp or wait time, priority/assignment badge, channel icon, last message preview
- Priority badges: Assigned Critical (red), Assigned Medium (yellow), Assigned Low (gray), Bot Handoff (blue), Requires Monitoring (purple)
- Channel icons: chat bubble (chat), envelope (email), phone (call)
- Clicking a ticket loads it in the center panel

### 1. Agent — Chats View
Center panel shows a live chat conversation:
- Ticket header: ticket number, topic, sentiment tag (e.g. "Frustrated"), owner name
- Conversation thread: customer messages left-aligned, AiMY/agent messages right-aligned
- Timestamps on each message
- Inline system events as centered gray labels (e.g. "Connecting you to a Specialist, you're no. 3 in the line")
- Text input at bottom with send button
- "Handoff to AiMY" full-width CTA button below the input

### 2. Agent — Emails View
Center panel shows an email thread:
- Email thread with collapsible message history (shows sender, date, preview)
- Expanded email shows full message with attachment preview (e.g. invoice_info.png)
- Reply area below: "Replying to [Customer]" header with Cc/Bcc fields
- Rich text toolbar (Bold, Italic, Underline, color picker, lists, link, attachments)
- "AiMY Draft" button — generates an AI-drafted reply
- "Send Email" primary CTA button (blue)
- Agent name and "Support Team" signature pre-filled in reply area

### 3. Agent — Calls View
Four key states visible in designs:

**Pre-call / AiMY handling:**
- Center panel shows AiMY actively handling the call with transcript
- Copilot shows smart summary of what AiMY has handled so far
- "Handoff to AiMY" button visible

**Live call with transcript:**
- Center panel split: left side shows Live Transcription, right side shows AiMY Copilot
- Transcription updates in real time with speaker labels
- Top bar shows call metadata: customer name, ticket number, duration, status chips (Ongoing, Pulsing, Actions)
- Action buttons in header: Verify Transaction, Process Refund, During Call
- AiMY Copilot shows: Smart Summary, Customer Profile, Recommended Actions

**Verify Transaction modal:**
- Overlay modal for verifying transaction details mid-call

**Post-call summary:**
- After call ends, Copilot shows a structured summary with notes, follow-up items, and next steps

### 4. Supervisor View
A separate dashboard for supervisors and admins. Contains:
- Queue overview with live agent statuses
- Performance metrics and SLA indicators
- Agent availability and workload distribution
- Escalation management
- Both light and dark mode variants exist

### 5. Settings Pages
Admin-facing configuration screens:
- **Custom Instructions** — Configure AiMY's behavior and prompt instructions, toggle settings, Knowledge Base connection
- **Knowledge Base** — Connect and manage knowledge sources (empty state and populated state)
- **AiMY Custom Instructions** — Detailed instruction editor with test/preview functionality, version history, feedback/vote system on instruction quality
- **Terms & Access** — User management table showing agents with role badges, permission toggles per agent (All, Chat, Email, Call, QA tabs)

---

## AiMY Copilot Panel (Right Panel)

The Copilot panel is persistent across all views and has two tabs:

**Insights tab (default):**
- Smart Summary — 3–4 bullet points summarizing the current situation
- Customer Profile — Name, email, sentiment badge ("Usually Frustrated", "Usually Concerned"), "View latest Chat" link
- Recommended Actions — AI-suggested next steps, each with:
  - Action name (e.g. "Process refund", "Escalate to specialist")
  - Reason (plain text explanation)
  - Amount if financial (e.g. "$129.00")
  - Method (e.g. "Original payment method")
  - Policy reference link (e.g. "Refund Policy v2", "Escalation SOP v1.3")

**Chat tab:**
- Conversational interface where agent asks AiMY questions about the ticket or customer
- AiMY responds with data-grounded answers

**Three-dot menu** on the Copilot header for additional options.

---

## Key Flows

**Chat ticket flow:** Queue → Agent picks ticket → Conversation loads → Agent reads Copilot insights → Responds → Resolves or escalates via Copilot recommended action

**Email ticket flow:** Queue → Agent opens email thread → Reads AiMY Smart Summary → Uses "AiMY Draft" to generate reply → Reviews and edits → Sends

**Call flow:** Incoming call → AiMY handles initially → Transcription starts → Agent joins (handoff) → Live transcript + Copilot guide agent → Post-call summary generated

**AI-to-human handoff:** Bot handles → escalates → agent joins queue (position shown) → agent takes over via ticket queue

**Human-to-AI handoff:** Agent clicks "Handoff to AiMY" → AiMY resumes handling

**Settings/Admin flow:** Admin configures custom instructions → connects knowledge base → manages agent access and permissions per channel

---

## @AiMY Options Feature
A feature being explored (in Explorations section) for giving agents more direct control over AiMY's behavior during a conversation — essentially a quick-action menu for invoking specific AiMY capabilities mid-conversation.

---

## Notification System
A complete notification component system exists as a separate section. Notifications cover ticket assignments, escalations, SLA warnings, and system alerts.

---

## UI Patterns Specific to Connect

- The three-panel layout (Queue / Conversation / Copilot) is the defining structural pattern — never collapse or remove the Copilot panel
- Sentiment tags on ticket cards use warning/error color palette (not brand colors)
- The "Handoff to AiMY" button is always full-width, positioned below the input field, visually distinct
- Email view uses a rich text editor toolbar — this is unique to the email channel
- Calls view introduces a transcript panel that replaces part of the center conversation area
- The "AiMY Draft" button in email is an AI shortcut — it should always appear near the send button
- Terms & Access table uses tab filters per channel (All, Chat, Email, Call, QA) — a pattern worth noting for any permissions UI

---

## Design Considerations and Open Areas

- Light and dark mode both fully designed — ensure new screens are built in both
- The @AiMY options feature is in exploration — not yet in the main Design section
- Supervisor view is partially designed — the Explorations section has more iterations than the main Design section
- The Settings pages are light mode only currently
- The Crossover section shows Talent candidate cards appearing inside Connect — this integration pattern (surfacing Talent data inside Connect) needs more design thinking
- A/B testing variants exist in Explorations for some flows

---

## Figma File Key Reference
- Main file: b2yAuQUN1y2JV5jzZfPyjE
- Agent Chats: node 1165:18901
- Agent Emails: node 262:176
- Agent Calls: node 1736:5073
- Supervisor: node 2019:15848
- Settings: node 1261:9560
- Chat Flow: node 468:592
