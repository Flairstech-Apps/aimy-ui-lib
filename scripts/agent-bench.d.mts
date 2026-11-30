export type BenchTask = { id: string | undefined; uses: string[]; avoid: { pattern: RegExp; why: string }[]; brief: string }
export function loadTasks(dir?: string): BenchTask[]
export function scoreTask(task: BenchTask, dir: string): { id: string | undefined; score: number; notes: string[] }
