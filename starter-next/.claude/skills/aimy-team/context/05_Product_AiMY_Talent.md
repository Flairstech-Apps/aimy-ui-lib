# AiMY Talent — Product Context

## Overview

**Domain:** HR and Talent Acquisition
**Product accent color:** Purple (#8b4ff4 — Primary 1/500)
**Primary users:** Recruiters, HR managers, talent acquisition specialists
**Design mode:** Both light and dark mode — dark mode is primary in production
**Figma file:** Mxh6Jlr7mPsIByKz02xXmE (pages: AIMY Talent node 2343:25652, Dark mode node 1797:36696)

AiMY Talent is an AI-assisted recruiting platform. Recruiters interact through a conversational interface — describing roles or ticket requirements — and AiMY returns ranked, scored candidates with AI-generated reasoning. It shares the navigation shell and sidebar with AiMY Sales and is accessible through AiMY Knowledge's product selector.

---

## Key Screens

### 1. Home Screen
- Greeting: "Hi, I'm AIMY Talent"
- Subtitle: "AI-powered platform for knowledge management, automation, and smart insights"
- 2x3 grid of suggested query cards (role-specific hiring prompts)
- One card shown in selected/highlighted state
- Left sidebar with collections and AI mode chat history
- Conversational input at bottom: "Start to find the best talent...."

### 2. Conversation + Candidate Results View
After a recruiter submits a query:
- Recruiter's message shown at top of conversation
- AiMY response below with "Top 5 Results" header and "View all" link
- Each candidate result card contains:
  - Name + status badge (e.g. "Interviewed" in orange)
  - Match score badge (e.g. "Great Match 82%" in green)
  - LinkedIn icon, email icon, phone icon, three-dot menu
  - Location (e.g. "Cairo, Egypt") + experience (e.g. "5+ years Experience")
  - 2–3 line bio summary
  - Skill tags (e.g. Figma, User Research, Prototyping, Wireframing)
  - "Why [Candidate]?" AI reasoning link (lightbulb icon)
- Below results: filter suggestion chips ("Candidates with most experience", "Most stable candidates", "Candidates with most experience")
- Conversational input at bottom

### 3. Candidate Profile Panel (Right Drawer)
Opens as a right-side drawer when a candidate is selected. Contains:

**Header:**
- Name, title
- Location, experience, phone
- Document icon, LinkedIn icon, email icon, close (X) button
- "View Source" button (primary, blue)
- "Download CV" button (secondary)
- Status tag (e.g. "Client Interview Accepted" — green)

**Recruiter Notes:**
- Author avatar, name, role
- Notes text (plain text, multi-line)
- Technical and Client acceptance status indicators ("Technical: Accepted", "Client: Accepted")
- "Last engaged" date

**Professional Summary:**
- Plain text paragraph

**Work Experience:**
- Job title with "Current Company" or "Previous Tech Co" badge
- Date range
- Description

**Education:**
- Degree, institution, year

**Skills & Technologies:**
- Tag cloud of skill badges

**Languages:**
- Listed below skills

### 4. Left Sidebar
- Collapse/expand toggle
- New chat (+)
- Search
- Collections: Shortlisted candidates, Interview feedback, Offers sent, See more
- Chats with AI mode icons and labels

---

## AI Modes

Each chat in the sidebar is labeled with an AI mode icon and name:

| Mode | Icon | Description |
|---|---|---|
| AI - Assisted candidate | T | General AI-assisted candidate search |
| AI - Predictive candidate | K | Predicts best candidates from patterns |
| AI-Screened candidate | S | Automated screening pass |
| AI-Matched profile | Tk | Matched against job requirements |
| AI-Ranked applicant | Sk | Ranked by overall suitability |
| AI-Shortlisted profile | T | Pre-shortlisted by AI |

---

## Key Flows

**Standard search flow:**
Recruiter describes role → AiMY returns ranked results → Recruiter reviews match scores and "Why?" reasoning → Opens profile drawer → Reviews full profile + recruiter notes → Shortlists

**Ticket-based flow:**
"Let's start working on ticket #13821 for a Project manager" → AiMY loads ticket context → Returns candidates matched to that specific ticket

**Add Candidate flow (manual):**
Multi-step form flow for manually adding a candidate — basic info, experience, skills, upload CV — with confirmation state

**Recruiter notes flow:**
Profile drawer open → Recruiter adds note → Note saved with author name, role, timestamp → Visible to all team members on same candidate

**Filter flow:**
Recruiter applies filters (role, experience, location, skills) → Results update → Filter chips visible above results

---

## UI Patterns Specific to Talent

- Match percentage badge is color-coded: green for high match (80%+), yellow/orange for medium, gray for low
- "Why [Candidate]?" uses a lightbulb icon — it should always be present on candidate cards as it's a key differentiator
- Skill tags use small rounded badges — they should not wrap excessively (max 4–5 visible, overflow truncated)
- The candidate profile panel is a right-side drawer — it does not navigate away from the results view
- Recruiter notes are team-visible and collaborative — this is not a private notes field
- Status badges on candidate cards (Interviewed, Shortlisted, Offer Sent) use the Warning/Success/brand color palette
- The "View all" link on results allows seeing beyond the top 5 — this should always be present when there are more than 5 results

---

## Dark Mode
A full dark mode version exists in the file (node 1797:36696). The dark mode uses:
- Dark Mood/900 (#171a1c) as the base background
- Dark Mood/800 (#2e3438) for card surfaces
- Same component structure as light mode
- Purple accent maintained across both modes

---

## Design Considerations and Open Areas

- The AI mode system in the sidebar needs clearer visual differentiation — the icons are small and the mode names are similar
- The "Why [Candidate]?" reasoning panel needs more design attention — currently it's just a link, it should open a dedicated explanation view
- Recruiter notes could benefit from threading or reply functionality for team discussions
- The filter suggestion chips below results are conversational/AI-generated — the design should make this distinction clear to recruiters
- Sharing or exporting a shortlist to a client or hiring manager is an open design need
- The Crossover section in the Connect file shows Talent candidate cards appearing inside Connect — this integration pattern needs a defined design language

---

## Figma File Key Reference
- File: Mxh6Jlr7mPsIByKz02xXmE
- AIMY Talent section: node 2343:25652
- Dark mode section: node 1797:36696
- Add Candidate Flow: node 3808:26311
- Filter Flow: node 2781:40232
