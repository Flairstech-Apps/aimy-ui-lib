// AiMY's doctrine as ESLint rules. The checks are server/doctrine-rules.mjs in
// the AiMY UI repo (copied here as doctrine-rules.mjs by scripts/agent-files.mjs),
// the same ones the MCP server's check_code runs, so the editor, the terminal,
// CI and an agent's own loop all say the same thing.
//
//   // eslint.config.js
//   import aimy from "@flairstech-aimy/eslint-plugin"
//   export default [aimy.configs.recommended]
//
// Every message says what is wrong and what to use instead. A deliberate
// exception is marked on the line or the line above, with its reason:
//   // aimy-allow <rule>: <why>        or   // eslint-disable-next-line aimy/<rule> -- <why>
// A mark without a reason, or naming no AiMY rule, is itself reported (aimy/bad-allow).

import { RULES, checkSource } from "./doctrine-rules.mjs"

const DOCS = "https://aimy-ui-lib.aimy.flairstech.com/AGENTS.md"

const make = (id, description) => ({
  meta: {
    type: "problem",
    docs: { description, url: DOCS },
    messages: { break: "{{why}} Use: {{use}}" },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        const source = context.sourceCode ?? context.getSourceCode()
        const file = context.filename ?? context.getFilename()
        for (const p of checkSource(source.text, file, {}, { only: id }))
          context.report({ loc: { line: p.line, column: Math.max(0, p.column - 1) }, messageId: "break", data: { why: p.why, use: p.use } })
      },
    }
  },
})

const rules = Object.fromEntries(RULES.map((r) => [r.id, make(r.id, r.why)]))
rules["bad-allow"] = make("bad-allow", "An exception to an AiMY rule must name a real rule and say why.")

const plugin = {
  meta: { name: "@flairstech-aimy/eslint-plugin", version: "1.0.0" },
  rules,
  configs: {},
}

plugin.configs.recommended = {
  name: "aimy/recommended",
  files: ["**/*.{js,jsx,ts,tsx,mjs,cjs}"],
  plugins: { aimy: plugin },
  rules: Object.fromEntries(Object.keys(rules).map((id) => [`aimy/${id}`, "error"])),
}

export default plugin
