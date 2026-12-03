# @flairstech-aimy/eslint-plugin

AiMY's doctrine as ESLint rules: the same checks the AiMY UI MCP server's `check_code` runs, so the editor, the terminal, CI and an AI agent's own loop all say the same thing.

```sh
npm i -D @flairstech-aimy/eslint-plugin @typescript-eslint/parser @eslint/css   # with @flairstech-aimy:registry in .npmrc
```

```js
// eslint.config.js
import aimy from "@flairstech-aimy/eslint-plugin"
export default [...aimy.configs.recommended]
```

`recommended` is a config for JavaScript, one for TypeScript and TSX through typescript-eslint's parser, and one for CSS through `@eslint/css` (both optional peers: without the parser only JavaScript files can be read, and without `@eslint/css` CSS isn't linted). The rules read the parser's own comments, so JSX text such as `src/*.tsx` or `Don't` never hides code.

Every message says what is wrong and what to use instead: `No native <select> … Use: Select (@aimy/select)`. Files copied in from the library (`components/button.tsx`) are read as library code, so the app-only rules (hand-built controls, physical left and right, made-up sizes) don't fire on them.

A deliberate exception goes on the line or the line above, with its reason:

```tsx
// aimy-allow physical-side: the safe-area insets are physical sides
// eslint-disable-next-line aimy/physical-side -- the safe-area insets are physical sides
```

A mark with no reason, or naming no AiMY rule, is reported itself (`aimy/bad-allow`).

Clean is not done: no pattern check sees how the screen looks or reads. Run the `aimy-ui-visual-review` and `aimy-ui-review` skills too.

Oxlint can load ESLint plugins through its JS plugins (`"jsPlugins": ["@flairstech-aimy/eslint-plugin"]` in `.oxlintrc.json`); that path is not tested here.
