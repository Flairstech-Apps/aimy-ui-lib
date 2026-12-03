import type { ESLint, Linter } from "eslint"

/** `recommended` is two configs (JavaScript; TypeScript and TSX through typescript-eslint's parser): spread it. */
declare const plugin: ESLint.Plugin & { configs: { recommended: Linter.Config[] } }
export default plugin
