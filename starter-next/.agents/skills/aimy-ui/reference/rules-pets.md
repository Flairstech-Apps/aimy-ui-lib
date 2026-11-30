<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI rules: Pets

Pets (AiMY's desktop pets):

- Each product has its own pet (`PET_FOR_PRODUCT`: Sales Lilac, Knowledge Wisp, Talent Indigo, QA Pixel, Voice Orb), in the product's chosen look (pixel, sticker or glossy), drawn with `AimyPet`. Never two pets for one product.
- Move her with the product's real events through her handle (`send("typing")`, `send("submit")`, `send("reply")`, `send("replyDone")`, `send("meetingStart")` …), never by forcing states in product code; an event her state machine doesn't allow is refused and reported.
- Her bubble (`speech`) says her line and offers one-click choices; it never takes focus and never asks for a confirmation to close. Before she records a meeting, consent comes first (`askConsent`, then `agree`).
- Import `@flairstech-aimy/tokens/pet.css` once in an app that shows a pet.
