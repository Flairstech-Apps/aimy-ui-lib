export type BenchTask = {
  id: string | undefined
  type: string
  area: string
  expect: string[]
  avoid: { pattern: RegExp; why: string }[]
  start?: string
  brief: string
}
export type BenchResult = { id: string | undefined; score: number; parts: Record<string, number>; notes: string[] }
export function loadTasks(dir?: string): BenchTask[]
export function scoreTask(
  task: BenchTask,
  dir: string,
  steps?: { typeErrs?: string[]; drawn?: { rendered: boolean; error?: string; axe: string[] } | null }
): BenchResult
export function scoreRun(dir: string, opts?: { render?: boolean }): Promise<BenchResult[]>
