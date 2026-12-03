---
id: rebuild-stage-labels
type: recreate
area: labels
expect: [Tag]
avoid:
  - pattern: "rounded-full"
    why: a hand-made pill misses the library's label look
  - pattern: "bg-(?:green|red|amber|yellow|blue|emerald|rose)-|text-(?:green|red|amber|yellow|blue|emerald|rose)-"
    why: colours come from the theme's tones, not Tailwind's palette
---

The project's own stage pill was deleted by mistake. Rebuild the deal stage labels on the deals list:
Won, Lost, Negotiation and Proposal, each easy to tell apart without relying on colour. Show the list
of eight deals with their company, value and stage.
