// Where an answer's imports point, as in an app that copied AiMY UI in with shadcn: @/components/<name>
// is the library's own part, @/lib/<name> its library code, and the npm package names its source. Used
// by the scorer's type check (scripts/agent-bench.mjs) and the render step (vitest.bench.config.mts).

import path from "node:path"

export const ROOT = path.resolve(import.meta.dirname, "../..")

/** TypeScript paths, relative to ROOT. */
export const TS_PATHS = {
  "@/components/*": ["registry/aimy/ui/*", "registry/aimy/brand/*", "components/*"],
  "@/lib/*": ["registry/aimy/lib/*", "lib/*"],
  "@/hooks/*": ["registry/aimy/hooks/*", "hooks/*"],
  "@flairstech-aimy/ui": ["package/ui/src/index.ts"],
  "@flairstech-aimy/ui/behaviors": ["package/ui/src/behaviors.ts"],
  "@flairstech-aimy/ui/primitives": ["package/ui/src/primitives.ts"],
  "@flairstech-aimy/ui/testing": ["package/ui/src/testing.ts"],
  // The starter's own modules (src/conversation.tsx): an answer may import them as the project would.
  "@/*": ["./*", "starter/src/*"],
}

/** The same, as a list of [prefix, candidate folders] for the render step's resolver. */
export const PREFIXES = Object.entries(TS_PATHS).map(([k, v]) => [k.replace(/\*$/, ""), v.map((x) => path.join(ROOT, x.replace(/\*$/, "")))])
