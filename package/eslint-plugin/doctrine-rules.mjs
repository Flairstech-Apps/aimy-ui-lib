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
// which builds the primitives those rules point to. A file copied in from the
// library is read as library code by what it holds, never by its name: the
// header line the registry writes into every copy, or the exact source of a
// current library file. An app's own components/card.tsx is the app's code.

import { LIBRARY_FILES, LIBRARY_PRINTS } from "./library-files.mjs"

export { LIBRARY_FILES }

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
    unlessLine: /(?:^|[\s{(,.!])(?:disabled|isDisabled)(?:\s*(?:=|&&|\?|\/?>)|\s+[\w-]+=)|\baria-disabled\b|<(?:img|svg|Image|video|picture)\b/,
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
    why: "Spacing stays on the AiMY 4px scale: 0, px, 0.5 to 6 (halves up to 3.5), 8, 10, 12, 15.",
    use: "The nearest step on the scale (p-6, gap-8, mt-10).",
    ref: "Doctrine",
    test: /(?<![\w-])-?(?:p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y)-(?:7|9|11|1[3-46-9]|[2-9]\d|\d{3,})\b/,
  },
  {
    id: "arbitrary-size",
    why: "A made-up size in brackets is off the scale: spacing, type and corners come from the tokens.",
    use: "The 4px spacing scale (p-3, gap-2), the type scale (text-2xs, text-xs, text-meta, text-sm) and the radius tokens (rounded-md, rounded-lg).",
    ref: "Doctrine",
    test: /(?<![\w-])-?(?:p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y|text|leading|tracking|rounded(?:-[a-z]{1,2})?)-\[-?\d+(?:\.\d+)?(?:px|rem|em)?\]|(?<![\w-])-?(?:w|h|size|inset|inset-x|inset-y|top|right|bottom|left|start|end)-\[-?\d+(?:\.\d+)?px\]/,
    app: true,
  },
  {
    id: "physical-side",
    why: "Left and right break a right-to-left page: an app's own classes use the logical forms.",
    use: "ms-/me-, ps-/pe-, start-/end-, text-start/text-end, border-s/border-e, rounded-s/rounded-e.",
    ref: "Moving between pages",
    // Tailwind classes, a style object's marginLeft or textAlign: "left", and CSS's margin-left or text-align: left.
    test: /(?<![\w-])-?(?:ml|mr|pl|pr|left|right|scroll-ml|scroll-mr)-(?:\d|\[|px\b|auto\b|full\b)|\btext-(?:left|right)\b|\bfloat-(?:left|right)\b|\brounded-(?:l|r|tl|tr|bl|br)(?![\w-])|\brounded-(?:l|r|tl|tr|bl|br)-|\bborder-[lr](?![\w-])|\bborder-[lr]-(?:0|edge|hairline|transparent)\b|\b(?:margin|padding)(?:Left|Right)\s*:|(?<![\w-])(?:margin|padding)-(?:left|right)\s*:|\btextAlign\s*:\s*["'`](?:left|right)|\btext-align\s*:\s*(?:left|right)\b/,
    // Centring (left-1/2 with -translate-x-1/2) reads the same in either direction.
    unless: (hit, line) => /^-?left-1$/.test(hit) && /(?<![\w-])left-1\/2\b/.test(line) && /-translate-x-1\/2\b/.test(line),
    css: true,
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
    test: /(?<!\b(?:href|to|id|htmlFor|hash)=["'\x60{]*)(?:(?<=[[:(,=]\s*|["'\x60])#(?![0-9]{4}(?:[0-9]{4})?(?![\w-]))|(?<=\b(?:solid|dashed|dotted|double)\s+|\d(?:px|rem|em)?\s+)#)(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|\brgba?\(|\bhsla?\(|\boklch\(/,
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
    // The title as toast's first argument or an object's title, and the sub line after any first argument
    // (t("saved") included). A ${…} counts as one character: its value's length isn't known.
    test: /\btoast(?:\.\w+)?\(\s*(?:\{[^}]{0,200}?\btitle:\s*)?(["'`])(?:(?!\1)[^\\\n$]|\\.|\$\{[^}]*\}){41,}\1|\btoast(?:\.\w+)?\((?:[^()]|\([^()]*\)){0,200}?\bsub:\s*(["'`])(?:(?!\2)[^\\\n$]|\\.|\$\{[^}]*\}){61,}\2/,
  },
  {
    id: "vague-button",
    why: "Every button names its action with a verb.",
    use: "The action's own words: \"Send the email\", \"Save the deal\", \"Book the call\".",
    ref: "Writing",
    // Props in braces may hold a > (onClick={() => n > 2 && go()}); the words may sit in {"…"}.
    test: /<(?:Button|button)\b(?:[^>{]|\{(?:[^{}]|\{[^{}]*\})*\})*>\s*(?:\{\s*["'`])?(?:Approve|Submit|OK|Ok|Okay|Yes|Learn more|Click here|Go)(?:["'`]\s*\})?\s*<\//,
  },
  {
    id: "plain-confirm",
    why: "No plain \"Are you sure?\": act at once with Undo, and ask with a typed confirmation only for what can't be undone.",
    use: "toast(…, { onUndo }) or useUndoable (@aimy/feedback); TypeToConfirm (@aimy/dialog) for the irreversible.",
    ref: "Doctrine",
    // The browser's confirm(), not a method or prop of that name (onConfirm, dialog.confirm()).
    // "Are you sure?" or "Are you sure you want to…", not help text that happens to ask ("Are you sure the CRM is connected?").
    test: /\bwindow\.confirm\(|(?<![\w.$]|function\s+)confirm\(|["'`>][^"'`<\n]*\bAre you sure(?:\s*\?|\s+(?:that\s+)?you\s+want)/,
  },
  {
    id: "hand-built-overlay",
    why: "Never build a dialog, menu or list box by hand, or straight on Radix: the library's carry the keyboard model and ARIA.",
    use: "Dialog, Menu, Popover, Select or Tooltip from the library, or its primitives (@aimy/dialog-primitive, menu-primitive, popover-primitive).",
    ref: "Never",
    test: /\brole=["'{]+(?:dialog|alertdialog|menu|listbox|combobox)["'}]|<dialog\b|<[a-z][\w-]*\s[^<>]*\bpopover(?:=["'{]|(?=[\s/>]))|\bimport\s*(?:type\s*)?\{[^}]*\b(?:Dialog|AlertDialog|DropdownMenu|ContextMenu|Menubar|NavigationMenu|Popover|Select|HoverCard|Tooltip|Toast|Toolbar|OneTimePasswordField)\b[^}]*\}\s*from\s+["']radix-ui["']|from\s+["']@radix-ui\/react-(?:dialog|alert-dialog|dropdown-menu|context-menu|menubar|navigation-menu|popover|select|hover-card|tooltip|toast)["']/,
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
  {
    id: "raw-table",
    why: "A table of records is the library's: it sorts, keeps its header, and says when it's empty, loading or failed.",
    use: "DataTable (@aimy/data-table); ChatTable (@aimy/chat-table) for a table inside a chat reply.",
    ref: "Showing data",
    test: /<table\b/,
    app: true,
  },
  {
    id: "raw-json",
    why: "People never read raw JSON: a value is shown in words, or as the interface it describes.",
    use: "A DescriptionList (@aimy/description-list) for a record; GenerativeUI (@aimy/generative-ui) for an answer drawn as interface.",
    ref: "An agent at work",
    // Code shown to developers (CodeBlock, pre, code) is fine.
    test: /(?<!<(?:CodeBlock|pre|code)\b[^>]*>\s*)\{\s*JSON\.stringify\(/,
    app: true,
  },
  {
    id: "icon-stroke",
    why: "Icons are Lucide at stroke 2, the weight the type is drawn for.",
    use: "Leave strokeWidth out; size the icon with size-* instead.",
    ref: "Icons",
    test: /<[A-Z][\w.]*\b[^>]*\bstrokeWidth=\{?["']?(?!2\b)\d/,
    app: true,
  },
  {
    id: "mark-in-message",
    why: "AiMY's turn in a conversation carries no mark: the AiMY mark is for AI elsewhere on a screen.",
    use: "Message (@aimy/message) with speaker=\"aimy\", as it is; no AimyMark inside it.",
    ref: "Conversations",
    test: /<Message\b[^>]*[^/]>(?:(?!<\/Message>)[\s\S]){0,4000}?<AimyMark\b/,
    app: true,
  },
  {
    id: "deck-truncate",
    why: "A slide never cuts its words short: text wraps, or the slide fits it smaller and says so.",
    use: "Let it wrap; shorten the words; or split the slide.",
    ref: "Presentations",
    test: /\btruncate\b|\bline-clamp-(?:\d|\[)|\btext-ellipsis\b/,
    onlyIf: /from\s+["']@\/components\/(?:deck|[\w-]+-deck)["']/,
    app: true,
  },
  {
    id: "own-live-region",
    why: "One live region speaks for the page: a part's own aria-live talks over it, or isn't heard.",
    use: "announce(message) from @aimy/announce; assertive only for a run that failed.",
    ref: "Accessibility",
    test: /\baria-live=/,
    app: true,
  },
  {
    id: "own-key-listener",
    why: "A shortcut written as a keydown listener fires while the person types, and no one can see it exists.",
    use: "useShortcut (@aimy/shortcuts), which skips fields and is shown with Kbd; a part's own keys come with the part.",
    ref: "Accessibility",
    test: /\baddEventListener\(\s*["'`]key(?:down|up)["'`]/,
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
  "agent-avatars.ts": {
    "raw-colour": "Each agent's two colours and their glass and chrome mixes are the agent avatars as decided (9 Dec 2026), drawn like the logo, not UI colour.",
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

/** The line the registry writes at the top of every file it ships, naming its item. */
export const libraryHeader = (item, file = ".tsx") =>
  /\.css$/.test(file)
    ? `/* From AiMY UI (@aimy/${item}). To update: npx shadcn@latest add @aimy/${item} --overwrite */`
    : `// From AiMY UI (@aimy/${item}). To update: npx shadcn@latest add @aimy/${item} --overwrite`
const HEADER = /^\s*(?:\/\/|\/\*) From AiMY UI \(@aimy\/[a-z0-9-]+\)/

/**
 * A library file's fingerprint, the same however an app's tooling wrote it: line endings, trailing
 * spaces, the header, "use client" (dropped in apps without server components) and where an "@/"
 * import points (an app may alias components/ui) don't change it.
 */
export function libraryPrint(text) {
  const norm = String(text)
    .replace(/\r\n/g, "\n")
    .replace(/^\s*(?:\/\/|\/\*) From AiMY UI \(@aimy\/[a-z0-9-]+\)[^\n]*\n/, "")
    .replace(/^\s*(["'])use client\1;?/, "")
    .replace(/(from\s+["'])@\/[\w./-]*\/([\w.-]+)(["'])/g, "$1@/$2$3")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trim()
  // FNV-1a, 32 bits, as 8 hex digits.
  let h = 0x811c9dc5
  for (let i = 0; i < norm.length; i++) {
    h ^= norm.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, "0")
}

/**
 * Whether a file is a copy of a library file, by what it holds: the registry's header line, or the exact
 * source of a library file as it is now. A file only named like one (an app's own components/card.tsx) is not.
 */
export function isLibraryCopy(file, text) {
  if (text === undefined) return false
  const src = String(text)
  return HEADER.test(src.slice(0, 400)) || (LIBRARY_FILES.has(baseName(file)) && LIBRARY_PRINTS.has(libraryPrint(src)))
}

// A deliberate exception, on the line or the line above: `// aimy-allow <rule-id>: why`, or ESLint's
// `// eslint-disable-next-line aimy/<rule-id> -- why`.
const ALLOW = /aimy-allow\s+([a-z-]+)(?:\s*:\s*(.*))?|eslint-disable(?:-next)?-line\s+(?:@flairstech-aimy\/|aimy\/)([a-z-]+)(?:.*?--\s*(.*))?/

/**
 * The source with every comment replaced by spaces, newlines kept, so line numbers and positions stay
 * true. Strings, template text and JSX text are kept (class names and words live there).
 *
 * It reads the code the way the language does, not line by line: JSX text is text, so `src/*.tsx`,
 * `a // b`, `Don't` or `5"` in it can't open a comment or a string; a regex is told from division by
 * what came before it (`return /[/*]/` is a regex); template literals nest. A file this scanner can't
 * follow loses nothing silently: an unclosed JSX element leaves the rest of the file unblanked, so its
 * breaks are still read. jsx: false for .ts files, where `<T>` is a type.
 */
export function blankComments(src, css = false, jsx = true) {
  const s = String(src)
  const n = s.length
  const out = s.split("")
  const blank = (a, b) => {
    for (let k = a; k < b && k < n; k++) if (out[k] !== "\n" && out[k] !== "\r") out[k] = " "
  }
  const lineEnd = (i) => {
    const e = s.indexOf("\n", i)
    return e < 0 ? n : e
  }
  const blockEnd = (i) => {
    const e = s.indexOf("*/", i + 2)
    return e < 0 ? n : e + 2
  }

  if (css) {
    for (let i = 0; i < n; ) {
      const c = s[i]
      if (c === "/" && s[i + 1] === "*") {
        const e = blockEnd(i)
        blank(i, e)
        i = e
      } else if (c === '"' || c === "'") {
        let j = i + 1
        while (j < n && s[j] !== c && s[j] !== "\n") j += s[j] === "\\" ? 2 : 1
        i = j + 1
      } else i++
    }
    return out.join("")
  }

  // Words after which an expression starts, so a / is a regex and a < is JSX.
  const EXPR_KW = new Set(["return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await", "default", "extends"])
  // The contexts, innermost last: code (counting its own braces), a template literal, a JSX tag, JSX text.
  const stack = [{ t: "code", braces: 0 }]
  // In code: whether an expression may start here ("op"), or a value just ended ("val").
  let prev = "op"
  let i = 0
  const popTo = () => {
    stack.pop()
    if (stack.at(-1)?.t === "code") prev = "val"
  }
  while (i < n) {
    const top = stack.at(-1)
    const c = s[i]
    const d = s[i + 1]
    if (top.t === "tpl") {
      if (c === "\\") i += 2
      else if (c === "`") {
        stack.pop()
        prev = "val"
        i++
      } else if (c === "$" && d === "{") {
        stack.push({ t: "code", braces: 0 })
        prev = "op"
        i += 2
      } else i++
      continue
    }
    if (top.t === "tag") {
      if (c === '"' || c === "'") {
        // An attribute's value: may run over lines.
        const e = s.indexOf(c, i + 1)
        i = e < 0 ? n : e + 1
      } else if (c === "{") {
        stack.push({ t: "code", braces: 0 })
        prev = "op"
        i++
      } else if (c === "/" && d === ">") {
        i += 2
        popTo()
      } else if (c === "/" && d === "*") {
        const e = blockEnd(i)
        blank(i, e)
        i = e
      } else if (c === "/" && d === "/") {
        const e = lineEnd(i)
        blank(i, e)
        i = e
      } else if (c === ">") {
        top.t = "text"
        i++
      } else i++
      continue
    }
    if (top.t === "text") {
      if (c === "{") {
        stack.push({ t: "code", braces: 0 })
        prev = "op"
        i++
      } else if (c === "<" && d === "/") {
        // A closing tag: </Name> or </>.
        const e = s.indexOf(">", i)
        i = e < 0 ? n : e + 1
        popTo()
      } else if (c === "<" && (d === ">" || /[A-Za-z]/.test(d ?? ""))) {
        stack.push({ t: "tag" })
        i++
      } else i++
      continue
    }

    // Code.
    if (c === "/" && d === "*") {
      const e = blockEnd(i)
      blank(i, e)
      i = e
      continue
    }
    if (c === "/" && d === "/") {
      const e = lineEnd(i)
      blank(i, e)
      i = e
      continue
    }
    if (c === '"' || c === "'") {
      let j = i + 1
      while (j < n && s[j] !== c && s[j] !== "\n") j += s[j] === "\\" ? 2 : 1
      i = j + 1
      prev = "val"
      continue
    }
    if (c === "`") {
      stack.push({ t: "tpl" })
      i++
      continue
    }
    if (c === "{") {
      top.braces++
      prev = "op"
      i++
      continue
    }
    if (c === "}") {
      i++
      if (top.braces === 0 && stack.length > 1) {
        // The end of a ${…} or a JSX {…}: back to the template, tag or text around it.
        stack.pop()
        continue
      }
      top.braces = Math.max(0, top.braces - 1)
      prev = "op"
      continue
    }
    if (c === "/" && prev === "op") {
      // A regex literal: to the unescaped / outside a [class], on this line.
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
        i = j + 1
        while (i < n && /[a-z]/i.test(s[i])) i++
        prev = "val"
        continue
      }
    }
    // A < that opens a line starts JSX too: a statement ended on the line before (no ; needed).
    const opensLine = /^\s*$/.test(s.slice(s.lastIndexOf("\n", i - 1) + 1, i))
    if (c === "<" && jsx && (prev === "op" || opensLine) && (d === ">" || /[A-Za-z]/.test(d ?? ""))) {
      // JSX, unless it is a generic's type parameter: <T,> or <T extends …>.
      const m = s.slice(i + 1, i + 80).match(/^([A-Za-z_$][\w$.:-]*)\s*(,|extends\b)?/)
      if (!m?.[2]) {
        stack.push({ t: "tag" })
        i++
        continue
      }
    }
    if (/[A-Za-z_$]/.test(c)) {
      let j = i + 1
      while (j < n && /[\w$]/.test(s[j])) j++
      prev = EXPR_KW.has(s.slice(i, j)) ? "op" : "val"
      i = j
      continue
    }
    if (/[0-9]/.test(c)) {
      while (i < n && /[\w.]/.test(s[i])) i++
      prev = "val"
      continue
    }
    if (c === ")" || c === "]") prev = "val"
    else if (!/\s/.test(c)) prev = "op"
    i++
  }
  return out.join("")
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
  const library = opts.library ?? isLibraryCopy(file, src)
  skip = { ...(library ? (LIBRARY_EXEMPT[baseName(file)] ?? {}) : {}), ...skip }
  const css = /\.css$/i.test(file)
  // opts.code: the source with its comments blanked already (the ESLint plugin, from the parser's own comments).
  const code = opts.code ?? blankComments(src, css, !/\.[cm]?ts$/i.test(file))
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
