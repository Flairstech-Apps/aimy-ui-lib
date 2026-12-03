// The bench's render step: draws every answer's Screen in jsdom and runs axe on it. Run by
// scripts/agent-bench.mjs with BENCH_ANSWERS (the run's folder) and BENCH_OUT (where to write results).

import { existsSync } from "node:fs"
import path from "node:path"
import { defineConfig } from "vitest/config"
import { PREFIXES, ROOT } from "./paths.mjs"

const EXT = ["", ".tsx", ".ts", "/index.tsx", "/index.ts", ".css"]

export default defineConfig({
  root: ROOT,
  plugins: [
    {
      name: "aimy-answer-paths",
      enforce: "pre",
      resolveId(id: string) {
        for (const [prefix, dirs] of PREFIXES as [string, string[]][]) {
          if (prefix.endsWith("/") ? !id.startsWith(prefix) : id !== prefix) continue
          const rest = prefix.endsWith("/") ? id.slice(prefix.length) : ""
          for (const dir of dirs)
            for (const ext of EXT) {
              const file = prefix.endsWith("/") ? path.join(dir, rest + ext) : dir
              if (existsSync(file) && !file.endsWith(path.sep)) return file
            }
        }
        return null
      },
    },
  ],
  test: {
    environment: "jsdom",
    pool: "threads",
    include: ["bench/agent/render.bench.tsx"],
    setupFiles: ["bench/agent/render-setup.ts"],
    testTimeout: 30_000,
  },
})
