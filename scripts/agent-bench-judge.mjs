#!/usr/bin/env node
// The bench's checklist judge (bench/agent/judge.json): yes-or-no questions about one screenshot, one item
// per call, Unknown allowed. It never runs by itself: a judge from another model family is plugged in
// as a command, and its items are trusted only after calibration against a person's labels.
//
//   node scripts/agent-bench-judge.mjs prepare <run>                 the questions, one per line, for every
//                                                                    screenshot the look step saved
//   node scripts/agent-bench-judge.mjs ask <run> --judge "<command>" asks each one: the command gets the
//                                                                    image path and the question as its two
//                                                                    arguments, and prints Yes, No or Unknown
//   node scripts/agent-bench-judge.mjs calibrate <labels.csv> <run>  agreement per item with a person's
//                                                                    labels (image,item,yes|no), as Cohen's
//                                                                    kappa; items under 0.6 are dropped
//
// Writes <run>/judge-questions.jsonl, <run>/judge-answers.jsonl and bench/agent/judge-calibration.json.

import { execFileSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { ROOT } from "../bench/agent/paths.mjs"

const { items } = JSON.parse(readFileSync(path.join(ROOT, "bench/agent/judge.json"), "utf8"))

/** Every screenshot the look step saved in a run, with each checklist question. */
export function questions(run) {
  const out = []
  for (const task of readdirSync(run)) {
    const look = path.join(run, task, "look")
    if (!existsSync(look)) continue
    for (const shot of readdirSync(look).filter((f) => f.endsWith(".png")))
      for (const item of items) out.push({ task, view: shot.replace(/\.png$/, ""), image: path.join(look, shot), item: item.id, question: item.question })
  }
  return out
}

/** Cohen's kappa for two lists of yes/no answers. */
export function kappa(a, b) {
  const n = a.length
  if (!n) return NaN
  const agree = a.filter((x, i) => x === b[i]).length / n
  const pa = a.filter((x) => x === "yes").length / n
  const pb = b.filter((x) => x === "yes").length / n
  const chance = pa * pb + (1 - pa) * (1 - pb)
  return chance === 1 ? 1 : (agree - chance) / (1 - chance)
}

if (process.argv[1]?.endsWith("agent-bench-judge.mjs")) {
  const [cmd, a, b] = process.argv.slice(2)
  const opt = (k) => (process.argv.includes(`--${k}`) ? process.argv[process.argv.indexOf(`--${k}`) + 1] : undefined)
  if (cmd === "prepare" && a) {
    const qs = questions(path.resolve(a))
    writeFileSync(path.join(a, "judge-questions.jsonl"), qs.map((q) => JSON.stringify(q)).join("\n") + "\n")
    console.log(`${qs.length} questions (${items.length} per screenshot) in ${path.join(a, "judge-questions.jsonl")}. Run the look step first if there are none.`)
  } else if (cmd === "ask" && a && opt("judge")) {
    const answers = []
    for (const q of questions(path.resolve(a))) {
      let said
      try {
        said = execFileSync(opt("judge"), [q.image, `${q.question} Answer Yes, No or Unknown.`], { encoding: "utf8", shell: true, timeout: 120_000 }).trim().toLowerCase()
      } catch {
        said = "unknown"
      }
      answers.push({ ...q, answer: /^yes/.test(said) ? "yes" : /^no/.test(said) ? "no" : "unknown" })
    }
    writeFileSync(path.join(a, "judge-answers.jsonl"), answers.map((x) => JSON.stringify(x)).join("\n") + "\n")
    const bad = answers.filter((x) => x.answer === items.find((i) => i.id === x.item)?.bad)
    console.log(`${answers.length} answers; ${bad.length} breaks seen. Trust only the items calibration kept.`)
  } else if (cmd === "calibrate" && a && b) {
    // labels.csv: image,item,yes|no — the image path as the look step wrote it.
    const labels = readFileSync(a, "utf8").trim().split(/\r?\n/).slice(1).map((l) => l.split(","))
    const answers = readFileSync(path.join(b, "judge-answers.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l))
    const report = {}
    for (const item of items) {
      const pairs = labels
        .filter(([, id]) => id === item.id)
        .map(([image, , person]) => [person.trim().toLowerCase(), answers.find((x) => x.item === item.id && path.resolve(x.image) === path.resolve(image))?.answer])
        .filter(([, judge]) => judge === "yes" || judge === "no")
      const k = kappa(pairs.map((p) => p[0]), pairs.map((p) => p[1]))
      report[item.id] = { pairs: pairs.length, kappa: Number.isFinite(k) ? Number(k.toFixed(2)) : null, keep: pairs.length >= 30 && k >= 0.6 }
    }
    writeFileSync(path.join(ROOT, "bench/agent/judge-calibration.json"), JSON.stringify(report, null, 2) + "\n")
    for (const [id, r] of Object.entries(report)) console.log(`${id}: ${r.pairs} labelled, kappa ${r.kappa ?? "n/a"} → ${r.keep ? "keep" : "drop"}`)
  } else {
    console.error("Usage: prepare <run> | ask <run> --judge \"<command>\" | calibrate <labels.csv> <run>")
    process.exit(1)
  }
}
