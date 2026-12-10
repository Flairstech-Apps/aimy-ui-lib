# AiMY Sales — Product Context

## Overview

**Domain:** Sales and Marketing Intelligence
**Product accent color:** Lavender/Light purple (#8d98ff — Primary 2/500)
**Primary users:** Sales representatives, business development managers, account managers
**Design mode:** Light mode primary (shares shell with AiMY Talent)
**Figma file:** Mxh6Jlr7mPsIByKz02xXmE (page: AIMY Sales, node 3959:36466)

AiMY Sales is a sales intelligence platform that helps sales and BD teams research prospects, track outreach, and surface detailed contact and company information through AI-assisted conversational search. It is architecturally and visually a sibling of AiMY Talent — they share the same navigation shell, sidebar structure, and conversational interface.

---

## Key Screens

### 1. Home Screen
Same structure as AiMY Talent home:
- Personalized greeting
- Suggested query cards for sales tasks
- Left sidebar with collections and chat history
- Conversational input at bottom

### 2. Conversation + Prospect Results View
After a sales rep submits a query, AiMY returns prospect cards stacked vertically. Each card shows:

**Prospect card layout:**
- Name (large, prominent)
- Company name + founding year (e.g. "Wand AI · Est. 2022") — "Contacted →" badge in top right
- Location (e.g. "Abu Dhabi, UAE")
- Phone (blue linked text, e.g. "+971 50 123 4567")
- Email (blue linked text)
- LinkedIn (blue linked text, e.g. "linkedin.com/in/jonathansacy")
- Background summary (2–3 sentences, plain text)

Multiple cards stack in the conversation. The same prospect can appear in multiple cards (de-duplication is an open issue).

### 3. Sales Result View (Alternative Layout)
A variant layout showing results in a more structured format:
- Left column: prospect list/sidebar
- Right panel: detailed prospect view with expanded contact info and background
- "How much info about this prospect?" prompt visible — suggesting the AI can surface more or less detail on demand

### 4. Left Sidebar
Same structure as AiMY Talent:
- New chat, Search
- Collections (for organizing prospect lists)
- Chat history with AI mode labels

---

## Key Flows

**Prospect discovery flow:**
Sales rep describes target profile → AiMY returns matched prospects with full contact details → Rep reviews background summaries → Initiates outreach via linked phone/email/LinkedIn directly from card

**Outreach tracking flow:**
Rep contacts prospect → "Contacted →" badge appears → Badge links to contact history/follow-up

**Deep research flow:**
Rep types "Show me all info about [prospect name]" or "How much info about this prospect?" → AiMY surfaces all available data

**Collections flow:**
Rep saves useful prospect lists to named collections for reuse and team sharing

---

## UI Patterns Specific to Sales

- Prospect cards are data-dense — all contact details (phone, email, LinkedIn) are inline with no need to open a separate drawer for basic info
- Phone, email, and LinkedIn are always shown as blue linked text — immediately actionable
- The "Contacted →" badge in the top right of each card is the primary outreach status indicator
- Company founding year appears next to the company name — a detail that signals the data depth AiMY surfaces
- Background summaries are plain text, 2–3 sentences, always present on every card
- The "How much info about this prospect?" conversational prompt is a unique pattern — the AI responds with layered detail on demand

---

## Relationship to AiMY Talent

AiMY Sales and AiMY Talent share:
- Identical navigation shell and top bar
- Same left sidebar structure, behavior, and collections pattern
- Same conversational interface and AI chat pattern
- Same logo shell (AiMY wordmark, bubble icon changes to Sales accent color)
- Both accessible through AiMY Knowledge's product selector

Key differences:
- Domain: prospects vs. candidates
- Sales prospect cards show all contact info inline (no profile drawer needed for basic details)
- No match percentage scoring in Sales
- No recruiter notes in Sales (activity/outreach log is an open design need)
- Sales results use a "Contacted" badge rather than interview status badges

---

## Design Considerations and Open Areas

- Duplicate prospect cards (same person appearing multiple times) need a design solution — de-duplication or a visual merge/grouping pattern
- A prospect detail panel (similar to Talent's candidate drawer) would be useful for deeper research without leaving the results view
- Activity logging and outreach history per prospect is an open design need — currently only the "Contacted" badge exists
- Pipeline or deal stage tracking is not yet designed — a significant future addition
- CRM integration (Salesforce, HubSpot) is a likely future requirement that will need a design language
- The "How much info about this prospect?" pattern is promising — it suggests a depth-control mechanism for AI output that could be generalized across products

---

## Figma File Key Reference
- File: Mxh6Jlr7mPsIByKz02xXmE
- AIMY Sales section: node 3959:36466
