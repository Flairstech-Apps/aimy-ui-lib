import js from "@eslint/js"
import globals from "globals"
import reactHooks from "eslint-plugin-react-hooks"
import tseslint from "typescript-eslint"

export default tseslint.config(
  {
    ignores: [
      "node_modules/",
      ".next/",
      "out/",
      "public/r/",
      "public/agents/visual-audit.js", // generated from registry/aimy/lib/visual-audit.ts, which is linted
      "next-env.d.ts",
      "demo/",
      "answers/", // agents' bench answers (gitignored): scored, not linted
      "bench/", // agents' answers and their references: scored by scripts/agent-bench.mjs, not linted
      "starter/",
      "starter-next/",
      "package/fixtures/",
      "package/*/dist/",
      "package/*/node_modules/",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { "react-hooks": reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },
  {
    files: ["**/*.{js,mjs,cjs}"],
    languageOptions: { globals: { ...globals.node } },
  }
)
