// Copied by scripts/agent-files.mjs from server/doctrine-rules.mjs. Edit that, not this.
// AiMY's doctrine rules as checks, shared by the build's doctrine lint
// (scripts/doctrine-lint.mjs, over the library's own source and the starters),
// the MCP server's check_code tool (over an agent's code, before it shows
// anyone) and the ESLint plugin (@flairstech-aimy/eslint-plugin, a generated
// copy of this file). No dependencies: the server image runs without
// node_modules.
//
// Each rule says what is wrong, what to use instead (an AiMY part or token),
// and which section of the rules it enforces. Code is read with its comments
// blanked out, so a comment may name what it forbids, and a pattern may span
// lines. Rules marked app apply to an app's own code, not to the library,
// which builds the primitives those rules point to; a file copied in from the
// library (components/button.tsx, lib/utils.ts) is read as library code.

import { LIBRARY_FILES } from "./library-files.mjs"

/** @typedef {{ id: string, why: string, use: string, ref: string, test: RegExp, app?: boolean, css?: boolean, onlyIf?: RegExp, unlessLine?: RegExp, unless?: (hit: string, line: string) => boolean }} Rule */

/** @type {Rule[]} */
export const RULES = [
  {
    id: "transition-all",
    why: "Never transition `all`.",
    use: "Name the properties, timed by the motion tokens: transition-[opacity,translate] duration-(--t-base) ease-out.",
    ref: "Accessibility",
    test: /\btransition-all\b|transition:\s*all\b|transitionProperty:\s*["'`]all\b/,
    css: true,
  },
  {
    id: "left-stripe",
    why: "No coloured stripe down a card's start edge (left, or right in a right-to-left page).",
    use: "A tinted ground (bg-warn-bg, bg-brand-dim) or a Tag that says the state in words.",
    ref: "Never",
    test: /\bborder-[ls]-(?:[2-9]|\[(?:[2-9]|\d{2,})(?:\.\d+)?px\])|border-(?:left|inline-start)(?:-width)?:\s*[2-9]px|border(?:Left|InlineStart)(?:Width)?:\s*["'`]?[2-9]/,
    css: true,
  },
  {
    id: "native-select",
    why: "No native <select>: it can't carry AiMY's keyboard model, look or right-to-left layout.",
    use: "Select (@aimy/select); Combobox (@aimy/combobox) for a long list you type to filter.",
    ref: "Never",
    test: /<select[\s>]/,
  },
  {
    id: "inline-onclick",
    why: "No inline onclick strings.",
    use: "An onClick handler.",
    ref: "Never",
    test: /\bonclick\s*=\s*["']/i,
  },
  {
    id: "muted-text",
    why: "No muted text: a state is said in words and colour, never by fading text.",
    use: "text-ink for words, text-ink-secondary for secondary words, a Tag (@aimy/tag) for a state.",
    ref: "Accessibility",
    test: /\btext-[a-z0-9-]+\/\d{1,2}\b|\btext-opacity-|(?<![\w:-])opacity-(?:[1-9]\d?|\[0?\.\d+\])(?![\w-])/,
    // A disabled control may fade (WCAG exempts it, and the library's controls do it at 38%): the
    // disabled attribute or a disabled flag on the line, not the word in text. An image or icon isn't text.
    unlessLine: /(?:^|[\s{(,.!])(?:disabled|isDisabled)(?:\s*(?:=|&&|\?|\}|\/?>)|\s+[\w-]+=)|\baria-disabled\b|<(?:img|svg|Image|video|picture)\b/,
  },
  {
    id: "faint-text",
    why: "ink-faint and ink-rule are for hairlines and glyphs; words bottom out at ink-quiet.",
    use: "text-ink-secondary or text-ink-quiet.",
    ref: "Accessibility",
    test: /\btext-ink-(?:faint|rule)\b/,
  },
  {
    id: "off-scale-space",
    why: "Spacing stays on the AiMY 4px scale: 0, px, 0.5, 1-6, 8, 10, 12, 15.",
    use: "The nearest step on the scale (p-6, gap-8, mt-10).",
    ref: "Doctrine",
    test: /(?<![\w-])-?(?:p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y)-(?:7|9|11|1[3-46-9]|[2-9]\d|\d{3,})\b/,
  },
  {
    id: "arbitrary-size",
    why: "A made-up size in brackets is off the scale: spacing, type and corners come from the tokens.",
    use: "The 4px spacing scale (p-3, gap-2), the type scale (text-2xs, text-xs, text-meta, text-sm) and the radius tokens (rounded-md, rounded-lg).",
    ref: "Doctrine",
    test: /(?<![\w-])-?(?:p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y|text|leading|tracking|rounded(?:-[a-z]{1,2})?)-\[-?\d+(?:\.\d+)?(?:px|rem|em)?\]/,
    app: true,
  },
  {
    id: "physical-side",
    why: "Left and right break a right-to-left page: an app's own classes use the logical forms.",
    use: "ms-/me-, ps-/pe-, start-/end-, text-start/text-end, border-s/border-e, rounded-s/rounded-e.",
    ref: "Moving between pages",
    test: /(?<![\w-])-?(?:ml|mr|pl|pr|left|right|scroll-ml|scroll-mr)-(?:\d|\[|px\b|auto\b|full\b)|\btext-(?:left|right)\b|\bfloat-(?:left|right)\b|\brounded-(?:l|r|tl|tr|bl|br)(?![\w-])|\brounded-(?:l|r|tl|tr|bl|br)-|\bborder-[lr](?![\w-])|\bborder-[lr]-(?:0|edge|hairline|transparent)\b/,
    // Centring (left-1/2 with -translate-x-1/2) reads the same in either direction.
    unless: (hit, line) => /^-?left-1$/.test(hit) && /(?<![\w-])left-1\/2\b/.test(line) && /-translate-x-1\/2\b/.test(line),
    app: true,
  },
  {
    id: "gradient-text",
    why: "No gradient text.",
    use: "text-ink, or text-brand for a word that leads.",
    ref: "Never",
    test: /\bbg-clip-text\b|background-clip:\s*text|backgroundClip:\s*["'`]text/,
    css: true,
  },
  {
    id: "raw-motion",
    why: "Every duration and curve is a motion token.",
    use: "duration-(--t-fast | --t-base | --t-slow) with ease-out, or the CSS variables var(--t-base) and var(--ease-out).",
    ref: "Accessibility",
    test: /\bduration-\[\d|\bduration-\d|\bease-\[|\bdelay-\[\d|\bdelay-\d|cubic-bezier\(|\bease-(?:in-out|in|linear)\b|(?:transition|animation)(?:-duration|-delay|Duration|Delay)?\s*:\s*["'`]?[^;"'`\n{}]*\b\d+(?:\.\d+)?m?s\b/,
    css: true,
  },
  {
    id: "raw-colour",
    why: "Every colour is a token; no hex, rgb(), hsl() or oklch() in components.",
    use: "A theme token: text-ink, bg-card, border-edge, text-ok-text, bg-warn-bg …",
    ref: "Doctrine",
    test: /(?<!\b(?:href|to|id|htmlFor|hash)=["'\x60{]*)(?:(?<=[[:(,=]\s*|["'\x60])#(?![0-9]{4}(?:[0-9]{4})?(?![\w-]))|(?<=\s)#(?=[0-9]*[a-fA-F])|(?<=\b(?:solid|dashed|dotted|double)\s+)#)(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|\brgba?\(|\bhsla?\(|\boklch\(/,
    css: true,
  },
  {
    id: "pulse",
    why: "No pulsing or pinging decoration.",
    use: "Say the state in words (a Tag), or show AiMY at work with Thinking (@aimy/thinking).",
    ref: "Never",
    test: /\banimate-(?:pulse|ping)\b/,
  },
  {
    id: "sparkles",
    why: "AI is marked with the AiMY mark, never with sparkles.",
    use: "AimyMark (@aimy/aimy-mark).",
    ref: "Doctrine",
    test: /<Sparkles?(?:Icon)?\b|\bimport\s*(?:type\s*)?\{[^}]*\bSparkles?(?:Icon)?\b[^}]*\}\s*from|✨/,
  },
  {
    id: "other-icons",
    why: "Icons are Lucide only, on the 24 grid at stroke 2.",
    use: "The same icon from lucide-react.",
    ref: "Icons",
    test: /from\s+["'](?:react-icons|@heroicons\/|@tabler\/icons|@phosphor-icons\/|phosphor-react|@radix-ui\/react-icons|@fortawesome\/|@mui\/icons-material|react-feather|feather-icons|@iconify\/)/,
  },
  {
    id: "raw-html",
    why: "Never put HTML into the page as a string: a model's or a source's HTML can carry script.",
    use: "GenerativeUI (@aimy/generative-ui) for an answer drawn as interface, StreamingText for words.",
    ref: "An agent at work",
    test: /\bdangerouslySetInnerHTML\b|\.(?:innerHTML|outerHTML)\s*=(?!\s*(?:""|''|``))|\binsertAdjacentHTML\(/,
  },
  {
    id: "long-toast",
    why: "A toast is a receipt: a title of 40 characters at most and one line of 60 at most.",
    use: "A title of a few words; the detail in sub, or on the screen it is about.",
    ref: "Doctrine",
    test: /\btoast(?:\.\w+)?\(\s*(["'`])(?:(?!\1)[^\\\n$]|\\.){41,}\1|\btoast(?:\.\w+)?\([^)]{0,200}?\bsub:\s*(["'`])(?:(?!\2)[^\\\n$]|\\.){61,}\2/,
  },
  {
    id: "vague-button",
    why: "Every button names its action with a verb.",
    use: "The action's own words: \"Send the email\", \"Save the deal\", \"Book the call\".",
    ref: "Writing",
    test: /<(?:Button|button)\b(?:=>|[^>])*>\s*(?:Approve|Submit|OK|Ok|Okay|Yes|Learn more|Click here|Go)\s*<\//,
  },
  {
    id: "plain-confirm",
    why: "No plain \"Are you sure?\": act at once with Undo, and ask with a typed confirmation only for what can't be undone.",
    use: "toast(…, { onUndo }) or useUndoable (@aimy/feedback); TypeToConfirm (@aimy/dialog) for the irreversible.",
    ref: "Doctrine",
    // The browser's confirm(), not a method or prop of that name (onConfirm, dialog.confirm()).
    test: /\bwindow\.confirm\(|(?<![\w.$]|function\s+)confirm\(|["'`>][^"'`<\n]*\bAre you sure\b/,
  },
  {
    id: "hand-built-overlay",
    why: "Never build a dialog, menu or list box by hand, or straight on Radix: the library's carry the keyboard model and ARIA.",
    use: "Dialog, Menu, Popover, Select or Tooltip from the library, or its primitives (@aimy/dialog-primitive, menu-primitive, popover-primitive).",
    ref: "Never",
    test: /\brole=["'{]+(?:dialog|alertdialog|menu|listbox)["'}]|\bimport\s*(?:type\s*)?\{[^}]*\b(?:Dialog|AlertDialog|DropdownMenu|ContextMenu|Menubar|NavigationMenu|Popover|Select|HoverCard|Tooltip|Toast|Toolbar|OneTimePasswordField)\b[^}]*\}\s*from\s+["']radix-ui["']|from\s+["']@radix-ui\/react-(?:dialog|alert-dialog|dropdown-menu|context-menu|menubar|navigation-menu|popover|select|hover-card|tooltip|toast)["']/,
    app: true,
  },
  {
    id: "raw-control",
    why: "A hand-styled button, field or pill misses the library's states, focus ring and sizes.",
    use: "Button (@aimy/button), Input or Textarea inside a Field (@aimy/field), Tag (@aimy/tag) for a pill.",
    ref: "Doctrine",
    test: /<(?:button|textarea)\b|<input\b(?![^>]*\btype=["']hidden["'])|<span\b[^>]*\bclassName=[^>]*\brounded-full\b[^>]*\bp[xy]?-/,
    app: true,
  },
  {
    id: "ai-in-sheet",
    why: "AI lives in the canvas, over the work it is about; never in a side sheet unless the brief asks for one.",
    use: "Canvas (@aimy/canvas), with \"Based on\" naming the work.",
    ref: "Doctrine",
    test: /<Sheet(?:Content)?\b/,
    onlyIf: /<(?:Message|Composer|ActionReview|AgentPlan|AgentSteps|Reasoning|StreamingText|GenerativeUI|ToolResults|Suggestion|ChangeReview)\b/,
    app: true,
  },
]

const BY_ID = new Map(RULES.map((r) => [r.id, r]))

// Library files allowed to break one named rule, with the reason; they hold for the library's own
// source and for every copy of the file in an app.
export const LIBRARY_EXEMPT = {
  "aimy-mark.tsx": {
    "raw-colour": "The logo's own gradient stops and wordmark blue are the brand mark, not UI colour.",
  },
  "orb.tsx": {
    "raw-colour": "The Silk orb is a canvas drawing in the products' own strand colours (voice.js makeSilk), not UI colour.",
  },
  "pet-engine.ts": {
    "raw-colour": "The pets' drawings, verbatim from the pets showcase: each pet's own fur, glass and sprite palette is part of the character, not UI colour.",
    "raw-html": "The pets' engine, verbatim from the showcase, draws its own SVG and bubble templates; text goes through esc(), and AimyPet never passes HTML in.",
  },
  "thinking.tsx": {
    "raw-colour": "The think-mark paints each particle in the logo's own gradient colour (read from MARK_GRADIENT), as the products do.",
  },
  "theme-script.tsx": {
    "raw-html": "The theme script is the library's own fixed string, run before paint so the page never flashes the wrong theme; no model or source text reaches it.",
  },
}

const baseName = (file) => String(file).split(/[\\/]/).pop() ?? ""

/** Whether a file is a copy of a library file (shadcn add puts them in components/, lib/ or hooks/). */
export function isLibraryCopy(file) {
  const parts = String(file).split(/[\\/]/)
  const base = parts.pop() ?? ""
  return LIBRARY_FILES.has(base) && /^(components|ui|lib|hooks|brand)$/.test(parts.pop() ?? "")
}

// A deliberate exception, on the line or the line above: `// aimy-allow <rule-id>: why`, or ESLint's
// `// eslint-disable-next-line aimy/<rule-id> -- why`.
const ALLOW = /aimy-allow\s+([a-z-]+)(?:\s*:\s*(.*))?|eslint-disable(?:-next)?-line\s+(?:@flairstech-aimy\/|aimy\/)([a-z-]+)(?:.*?--\s*(.*))?/

/**
 * The source with every comment replaced by spaces, newlines kept, so line numbers and positions
 * stay true. Strings are kept (class names live in them). A quote in JSX text can open a string the
 * scanner never closes; strings in quotes end at the line, so the damage stops there.
 */
export function blankComments(src, css = false) {
  const s = String(src)
  let out = ""
  let i = 0
  const n = s.length
  // What came before, to tell a regex literal from division: a regex follows an operator or bracket.
  let prev = ""
  const templates = []
  while (i < n) {
    const c = s[i]
    const d = s[i + 1]
    if (c === "/" && d === "*") {
      const end = s.indexOf("*/", i + 2)
      const stop = end < 0 ? n : end + 2
      out += s.slice(i, stop).replace(/[^\n]/g, " ")
      i = stop
      continue
    }
    if (!css && c === "/" && d === "/" && s[i - 1] !== ":") {
      let stop = s.indexOf("\n", i)
      if (stop < 0) stop = n
      out += " ".repeat(stop - i)
      i = stop
      continue
    }
    if (!css && (c === '"' || c === "'")) {
      let j = i + 1
      while (j < n && s[j] !== c && s[j] !== "\n") j += s[j] === "\\" ? 2 : 1
      out += s.slice(i, j + 1)
      i = j + 1
      prev = c
      continue
    }
    if (!css && c === "`") {
      let j = i + 1
      while (j < n && s[j] !== "`") {
        if (s[j] === "\\") j += 2
        else if (s[j] === "$" && s[j + 1] === "{") break
        else j++
      }
      if (s[j] === "$") {
        templates.push(0)
        out += s.slice(i, j + 2)
        i = j + 2
      } else {
        out += s.slice(i, j + 1)
        i = j + 1
      }
      prev = "`"
      continue
    }
    if (!css && templates.length) {
      if (c === "{") templates[templates.length - 1]++
      else if (c === "}") {
        if (templates[templates.length - 1] === 0) {
          // Back inside the template literal: read on to its end or the next ${.
          templates.pop()
          let j = i + 1
          while (j < n && s[j] !== "`") {
            if (s[j] === "\\") j += 2
            else if (s[j] === "$" && s[j + 1] === "{") break
            else j++
          }
          if (s[j] === "$") {
            templates.push(0)
            out += s.slice(i, j + 2)
            i = j + 2
          } else {
            out += s.slice(i, j + 1)
            i = j + 1
          }
          continue
        }
        templates[templates.length - 1]--
      }
    }
    // Not "</" (a closing tag) or "/>" (a self-closing one).
    if (!css && c === "/" && d !== ">" && prev !== "<" && /^$|[(,=:[!&|?{};+\-*%~^]$/.test(prev)) {
      // A regex literal: copy it whole, so a // or /* inside it isn't read as a comment.
      let j = i + 1
      let cls = false
      while (j < n && s[j] !== "\n") {
        if (s[j] === "\\") j += 2
        else {
          if (s[j] === "[") cls = true
          else if (s[j] === "]") cls = false
          else if (s[j] === "/" && !cls) break
          j++
        }
      }
      if (s[j] === "/") {
        out += s.slice(i, j + 1)
        i = j + 1
        prev = "/"
        continue
      }
    }
    out += c
    if (!/\s/.test(c)) prev = c
    i++
  }
  return out
}

const lineStarts = (text) => {
  const starts = [0]
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") starts.push(i + 1)
  return starts
}
const lineOf = (starts, at) => {
  let lo = 0
  let hi = starts.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (starts[mid] <= at) lo = mid
    else hi = mid - 1
  }
  return lo
}

/**
 * Every break of the rules in one file, each once per line and rule.
 * opts.library: the library's own source (app rules don't apply).
 * skip: rule ids this file may break, with the reason (the lint's exemptions).
 * opts.only: run just this rule (the ESLint plugin runs one rule at a time).
 */
export function checkSource(text, file = "code", skip = {}, opts = {}) {
  const src = String(text)
  const library = opts.library ?? isLibraryCopy(file)
  skip = { ...(library ? (LIBRARY_EXEMPT[baseName(file)] ?? {}) : {}), ...skip }
  const css = /\.css$/i.test(file)
  const code = blankComments(src, css)
  const lines = src.split(/\r?\n/)
  const starts = lineStarts(code)
  const codeLines = code.split(/\r?\n/)
  // What each line's comments say: the characters blanking removed. A mark is read only from there, never
  // from a string that happens to hold the words.
  const said = lines.map((line, i) => [...line].map((ch, j) => (codeLines[i]?.[j] === ch ? " " : ch)).join(""))
  // Marked exceptions by line: the rule ids allowed on it, and the bad marks.
  const allowed = new Map()
  const problems = []
  const wantBad = !opts.only || opts.only === "bad-allow"
  said.forEach((comment, i) => {
    const line = lines[i]
    const m = comment.match(ALLOW)
    if (!m) return
    if (opts.only && opts.only !== "bad-allow" && (m[1] ?? m[3]) !== opts.only) return
    const id = m[1] ?? m[3]
    const reason = (m[2] ?? m[4] ?? "").trim()
    if (!BY_ID.has(id)) {
      if (wantBad) problems.push({ file, line: i + 1, column: 1, rule: "bad-allow", why: `"${id}" is not an AiMY rule, so this exception allows nothing.`, use: `One of: ${RULES.map((r) => r.id).join(", ")}.`, ref: "Tools for agents", code: line.trim() })
      return
    }
    if (reason.length < 8) {
      if (wantBad) problems.push({ file, line: i + 1, column: 1, rule: "bad-allow", why: `An exception to ${id} needs its reason, so a reviewer can judge it.`, use: `// aimy-allow ${id}: <why this one is right>`, ref: "Tools for agents", code: line.trim() })
      return
    }
    // A mark on a line of its own covers the next line; on a line of code, that line.
    const target = (codeLines[i] ?? "").replace(/\{\s*\}/g, "").trim() ? i : i + 1
    if (!allowed.has(target)) allowed.set(target, new Set())
    allowed.get(target).add(id)
  })
  const seen = new Set()
  if (opts.only === "bad-allow") return problems
  for (const rule of RULES) {
    if (opts.only && rule.id !== opts.only) continue
    if (skip[rule.id]) continue
    if (library && rule.app) continue
    if (css && !rule.css) continue
    if (rule.onlyIf && !rule.onlyIf.test(code)) continue
    const re = new RegExp(rule.test.source, rule.test.flags.includes("g") ? rule.test.flags : rule.test.flags + "g")
    for (const m of code.matchAll(re)) {
      const at = m.index ?? 0
      const ln = lineOf(starts, at)
      const key = `${rule.id}:${ln}`
      if (seen.has(key)) continue
      seen.add(key)
      if (allowed.get(ln)?.has(rule.id)) continue
      if (rule.unlessLine?.test(codeLines[ln] ?? "")) continue
      if (rule.unless?.(m[0], codeLines[ln] ?? "")) continue
      problems.push({ file, line: ln + 1, column: at - starts[ln] + 1, rule: rule.id, why: rule.why, use: rule.use, ref: rule.ref, code: (lines[ln] ?? "").trim() })
    }
  }
  return problems.sort((a, b) => a.line - b.line || a.column - b.column)
}

/** The exceptions a file marks, so a review can see each one and its reason. */
export function allowsIn(text) {
  const out = []
  String(text)
    .split(/\r?\n/)
    .forEach((line, i) => {
      const m = line.match(ALLOW)
      if (m && BY_ID.has(m[1] ?? m[3])) out.push({ line: i + 1, rule: m[1] ?? m[3], reason: (m[2] ?? m[4] ?? "").trim() })
    })
  return out
}

/** What no pattern check can see, said with every clean result so "clean" is never read as "done". */
export const NOT_CHECKED = [
  "how it looks rendered: alignment, spacing between parts, overflow, contrast, both themes (run aimy-ui-visual-review)",
  "whether the words are plain and every number says what it means beside its action (run aimy-ui-review)",
  "whether the right part was chosen for the job, and whether an AI change is shown for review before it applies",
]
