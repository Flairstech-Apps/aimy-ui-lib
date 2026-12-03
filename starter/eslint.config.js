// Written by scripts/agent-files.mjs. AiMY UI's rules as ESLint rules: the same checks as the AiMY UI
// MCP server's check_code. Run them with npx eslint . (or pnpm lint). React's hook rules come too: the
// library's own files name them where they make a deliberate exception.
import aimy from "@flairstech-aimy/eslint-plugin"
import reactHooks from "eslint-plugin-react-hooks"

export default [
  { ignores: ["dist/", ".next/", "out/", "node_modules/"] },
  ...aimy.configs.recommended,
  { files: ["**/*.{js,jsx,ts,tsx}"], plugins: { "react-hooks": reactHooks }, rules: reactHooks.configs.recommended.rules },
]
