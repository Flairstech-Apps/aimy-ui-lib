---
id: agent-surface
type: new-screen
area: standards
expect: [A2uiSurfaceView, useA2ui()]
avoid:
  - pattern: "case \"(?:Heading|Text|StatTiles|Actions)\"|component === \"|\\.component\\s*===|switch \\(\\w+\\.component"
    why: the surface is drawn from the shared catalogue, not mapped to parts by hand
  - pattern: "<pre[\\s>]|dangerouslySetInnerHTML"
    why: never raw JSON or HTML on the screen
---

Our renewals agent speaks A2UI 1.0. For the Kestrel Logistics renewal it sends one surface with a
heading, three figures (contract value £48,000 against £44,000 last year; seats 120 of 150 in use;
renewal in 21 days, by 31 December) and a button to draft the renewal email. Draw what it sends, and
send the agent the button press when the rep uses it. Use plain values in the agent's components, with
no data-model bindings.
