# AiMY Knowledge — Product Context

## Overview

**Domain:** Knowledge Management
**Product accent color:** Blue (#3369FF)
**Primary users:** All AiMY ecosystem users — support agents, recruiters, sales reps, QA managers, HR teams
**Design mode:** Light mode primary
**Figma file:** Mxh6Jlr7mPsIByKz02xXmE (page: AIMY Knowledge, node 2320:72531)

AiMY Knowledge is the AI-powered knowledge layer of the ecosystem. It gives users a conversational interface to query internal documentation, policies, SOPs, and ingested knowledge bases. It also acts as the knowledge backbone feeding other products — Connect uses it for Copilot answers, Talent uses it for job context, QA uses it for policy references in audit scoring.

Uniquely, AiMY Knowledge is a multi-product hub: the intro screen lets users select which AiMY product context they want to query (Knowledge, Sales, or Talent), and the sidebar reflects the active product's conversation history.

---

## Key Screens

### 1. Intro Screen (Product Selector)
The landing screen before the user selects a product context. Shows:
- Personalized greeting: "Hello, [Name]" in large display text (brand blue gradient)
- Three product selector cards in a vertical list:
  - AiMY Knowledge (with K icon)
  - AiMY Sales (with S icon)
  - AiMY Talent (with T icon)
- Each card is selectable — clicking one loads that product's conversational context
- When a card is selected, a description and suggested prompts appear to the right
  - Example for Knowledge: "Handle employee queries, benefits information, and HR policy-related questions" with prompt suggestions: "Start to find the best talent", "Hire Smarter with AI", "That Finds the Right Match"
- Conversational input at the bottom: "Start to find the best talent...."
- User status dropdown in top right (Online, Offline, Wrap-up, Logout)

### 2. AiMY Talent Home (after selecting Talent context)
- Full-screen greeting: "Hi, I'm AIMY Talent"
- Subtitle: "AI-powered platform for knowledge management, automation, and smart insights"
- 2x3 grid of suggested query cards:
  - "Shall we start hiring the Frontend Engineer?"
  - "Let's start working on ticket #13821 for a Project manager." (highlighted/selected state)
  - "Should I begin the hiring process for the QA Tester?"
  - "Are we ready to start hiring the Data Analyst?"
  - "Would you like me to initiate hiring the Graphic Designer?"
  - "Do we proceed with hiring the Backend Developer?"
- Left sidebar shows collections and AI mode chat history
- Conversational input at bottom

### 3. Conversation + Results View
After submitting a query, the screen transitions to a full conversation view with results inline.

### 4. Left Sidebar
- Collapse/expand toggle button
- New chat button (+)
- Search bar
- Collections section:
  - New collection
  - Shortlisted candidates
  - Interview feedback
  - Offers sent
  - See more
- Chats section with AI mode labels per conversation:
  - AI - Assisted candidate (T icon)
  - AI - Predictive candidate (K icon)
  - AI-Screened candidate (S icon)
  - AI-Matched profile (Tk icon)
  - AI-Ranked applicant (Sk icon)
  - AI-Shortlisted profile (T icon)
  - AI - Assisted candidate (K icon)

---

## Navigation Shell (Knowledge-specific)

The Knowledge product has a compact top navigation that differs slightly from Connect:
- Left: AiMY Knowledge logo (old K icon — may be updated to new bubble mark)
- Center: Phone/call button + dropdown, product switcher showing active products (K, AiMY Talent, S icons)
- Right: Notification bell, user avatar with name, role, and online status dot

The center product switcher shows which products are active in the current session — this is how users switch between Knowledge, Talent, and Sales contexts without leaving the interface.

---

## Key Flows

**Product context selection flow:**
User lands on intro screen → sees three product cards → selects one (e.g. Talent) → right panel shows context description and suggested prompts → user clicks a prompt or types a query → conversation begins

**Query flow:**
User types or selects a query → AiMY responds with sourced answer or candidate results → user follows up conversationally → saves useful results to a collection

**Collection building flow:**
User receives useful answer → saves to collection → collections become reusable reference for team (e.g. "Shortlisted candidates", "Interview feedback")

**Cross-product knowledge flow:**
Connect Copilot queries Knowledge for policy context → Knowledge returns sourced answer → Copilot surfaces it as a policy reference link in Recommended Actions

**Add Candidate flow (documented in file):**
Recruiter adds a candidate manually through a structured flow — form steps, file uploads, confirmation states

**Add File flow (documented in file):**
Admin adds a new knowledge source/file to the knowledge base — upload flow with progress states

**Filter Flow (documented in file):**
Users filter candidate or knowledge results using structured filter criteria

---

## UI Patterns Specific to Knowledge

- The intro screen product selector is a vertical card list — not tabs or a dropdown. Each card is a full-width selectable row with icon and label
- When a product card is selected, the right side animates in with context description and prompt suggestions
- Suggested query cards on the Talent home are a 2x3 grid with one card highlighted (the most recently active or AI-recommended one)
- The left sidebar is collapsible with a toggle button — collapsed state gives more space to the conversation
- AI mode labels in the sidebar chat list use different product icons (K, T, S) to indicate which product context each chat belongs to
- The conversational input is always at the bottom, full width, with an AI icon button on the left and send button on the right
- User status (Online/Offline/Wrap-up) is accessible from the avatar dropdown — this is important for contact center users who need to set availability

---

## Sections in the Figma File

Beyond the main designs, the Knowledge file contains designs for multiple products:

- **AIMY Knowledge** — Main Knowledge product screens
- **AIMY Talent** — Talent product screens (shared file)
- **AIMY Sales** — Sales product screens (shared file)
- **AIMY QA** — QA screens (early versions)
- **Dark mode** — Dark mode variants of Talent and the main shell
- **Add Candidate Flow** — Multi-step flow for manually adding candidates
- **Add File Flow** — Flow for adding knowledge sources
- **Filter Flow** — Filter UI for refining results
- **Alert States** — System alert and error states
- **AMIY Call Flow** — Call handling flow designs
- **Brand Guideline** — Logo, color, typography guidelines
- **Color Palette** — AiMY brand color system
- **Email Templates** — Email notification templates
- **Portable Agent** — A portable/embedded agent concept
- **Avatars** — AI avatar concepts (robot, animal, blob character explorations)
- **Inspire** — Competitive research (Perplexity, Gemini, ChatGPT, Cohere, Grok, Copilot)

---

## Design Considerations and Open Areas

- The product selector on the intro screen is a powerful UX pattern — it makes Knowledge feel like a unified entry point to the whole ecosystem rather than just a knowledge base
- The suggested query cards need to be dynamic per user role — a recruiter should see Talent-related queries, a support agent should see Connect-related ones
- The collections feature (Shortlisted candidates, Interview feedback, Offers sent) is Talent-specific in current designs — it needs to be generalized for other product contexts
- The sidebar AI mode labels (K, T, S icons) are a subtle but important navigation aid — they should be consistent with the product icon system
- The "Add Candidate" and "Add File" flows are documented but need visual polish to match the current brand system
- The Portable Agent concept (in explorations) is a potentially significant feature — an embedded AiMY widget that works outside the main product shell

---

## Figma File Key Reference
- File: Mxh6Jlr7mPsIByKz02xXmE
- Intro Screen: node 3664:23762
- Suggestions/Home: node 3664:24214
- AIMY Knowledge section: node 2320:72531
- AIMY Talent section: node 2343:25652
- Add Candidate Flow: node 3808:26311
- AIMY Sales: node 3959:36466
