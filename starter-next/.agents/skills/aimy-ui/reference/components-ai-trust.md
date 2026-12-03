<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI components: AI: trust

Install any with `npx shadcn@latest add @aimy/<name>` (or `https://aimy-ui-lib.aimy.flairstech.com/r/<name>.json`), or import it from `@flairstech-aimy/ui`. Each page is also Markdown: add .md to its address.

- **Citations & sources** (`@aimy/citation`): A numbered marker in an answer that points at its source (Knowledge's .cite). https://aimy-ui-lib.aimy.flairstech.com/components/citation/
- **Trust state** (`@aimy/trust-state`): The trust condition of a source, on the source (Knowledge's statusBadge): current (No issues), outdated (Out of date), conflicting, draft, unowned, unused, superseded (also says Not in answers). https://aimy-ui-lib.aimy.flairstech.com/components/trust-state/
- **Trust disclosure** (`@aimy/trust-disclosure`): What an answer is grounded on, said under it (Knowledge's .trust-disclosure): rows in ok, warn, err or none tone, and the warm exclusion ground when nothing could answer, with DisclosureAction for the way forward. https://aimy-ui-lib.aimy.flairstech.com/components/trust-disclosure/
- **Confidence & score** (`@aimy/confidence`): How sure AiMY is about a group of facts, in words, with why (Sales' .b-conf): ok (a check), old (May be out of date, Check again), gap (Partly known), none (Not known yet, Find out more), busy (Checking again). https://aimy-ui-lib.aimy.flairstech.com/components/confidence/
- **Answer origin** (`@aimy/answer-origin`): Where a part of AiMY's answer comes from, said where it is read: your sources, a tool AiMY ran, AiMY's general knowledge (warn ink, may be out of date), or a source AiMY couldn't reach. https://aimy-ui-lib.aimy.flairstech.com/components/answer-origin/
- **Claim check** (`@aimy/claim-check`): Whether a claim AiMY makes was checked, and by what, right after it in words and colour: Checked by the CRM, Checked by Lina Farouk, or AiMY's word, not checked (with Check it in one click). https://aimy-ui-lib.aimy.flairstech.com/components/claim-check/
- **When AiMY is unavailable**: https://aimy-ui-lib.aimy.flairstech.com/components/unavailable/
