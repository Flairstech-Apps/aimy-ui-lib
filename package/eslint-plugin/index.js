// AiMY's doctrine as ESLint rules. The checks are server/doctrine-rules.mjs in
// the AiMY UI repo (copied here as doctrine-rules.mjs by scripts/agent-files.mjs),
// the same ones the MCP server's check_code runs, so the editor, the terminal,
// CI and an agent's own loop all say the same thing.
//
//   // eslint.config.js
//   import aimy from "@flairstech-aimy/eslint-plugin"
//   export default [...aimy.configs.recommended]
//
// Every message says what is wrong and what to use instead. A deliberate
// exception is marked on the line or the line above, with its reason:
//   // aimy-allow <rule>: <why>        or   // eslint-disable-next-line aimy/<rule> -- <why>
// A mark without a reason, or naming no AiMY rule, is itself reported (aimy/bad-allow).

import { createRequire } from "node:module"
import { RULES, checkSource } from "./doctrine-rules.mjs"

const { version } = createRequire(import.meta.url)("./package.json")

// The rules read the file's text, so any parser that accepts it will do. TypeScript and TSX need
// typescript-eslint's parser (a peer: `npm i -D @typescript-eslint/parser`); without it, JavaScript
// files still lint and the recommended config says why .ts files can't.
let tsParser
try {
  tsParser = (await import("@typescript-eslint/parser")).default
} catch {
  tsParser = undefined
}
// CSS files go through ESLint's CSS language (@eslint/css, also an optional peer): the CSS rules
// (raw colours, transition: all, motion, physical sides) then run in the editor too.
let css
try {
  css = (await import("@eslint/css")).default
} catch {
  css = undefined
}

/**
 * The source with its comments blanked, from the parser's own comment list: it knows JSX text from a
 * comment and a regex from division, so nothing is guessed. Undefined when the language gives no list
 * (checkSource then reads the file itself).
 */
function blanked(source) {
  if (typeof source.getAllComments !== "function") return undefined
  const out = source.text.split("")
  for (const c of source.getAllComments()) for (let k = c.range[0]; k < c.range[1]; k++) if (out[k] !== "\n" && out[k] !== "\r") out[k] = " "
  return out.join("")
}

const DOCS = "https://aimy-ui-lib.aimy.flairstech.com/AGENTS.md"

const make = (id, description) => ({
  meta: {
    type: "problem",
    docs: { description, url: DOCS },
    messages: { break: "{{why}} Use: {{use}}" },
    schema: [],
  },
  create(context) {
    const run = () => {
      const source = context.sourceCode ?? context.getSourceCode()
      const file = context.filename ?? context.getFilename()
      for (const p of checkSource(source.text, file, {}, { only: id, code: blanked(source) }))
        context.report({ loc: { line: p.line, column: Math.max(0, p.column - 1) }, messageId: "break", data: { why: p.why, use: p.use } })
    }
    // Program in JavaScript and TypeScript, StyleSheet in CSS.
    return { Program: run, StyleSheet: run }
  },
})

const rules = Object.fromEntries(RULES.map((r) => [r.id, make(r.id, r.why)]))
rules["bad-allow"] = make("bad-allow", "An exception to an AiMY rule must name a real rule and say why.")

const plugin = {
  meta: { name: "@flairstech-aimy/eslint-plugin", version },
  rules,
  configs: {},
}

const all = Object.fromEntries(Object.keys(rules).map((id) => [`aimy/${id}`, "error"]))
const jsx = { parserOptions: { ecmaFeatures: { jsx: true } } }

// One config for JavaScript, one for TypeScript with its parser, so the recommended config lints a
// .tsx file out of the box. Spread it: `export default [...aimy.configs.recommended]`, or use one
// entry on its own.
plugin.configs.recommended = [
  { name: "aimy/recommended/js", files: ["**/*.{js,jsx,mjs,cjs}"], plugins: { aimy: plugin }, languageOptions: jsx, rules: all },
  tsParser
    ? { name: "aimy/recommended/ts", files: ["**/*.{ts,tsx,mts,cts}"], plugins: { aimy: plugin }, languageOptions: { parser: tsParser, ...jsx }, rules: all }
    : { name: "aimy/recommended/ts", files: ["**/*.{ts,tsx,mts,cts}"], plugins: { aimy: plugin }, rules: all },
  ...(css ? [{ name: "aimy/recommended/css", files: ["**/*.css"], plugins: { aimy: plugin, css }, language: "css/css", rules: all }] : []),
]

export default plugin
