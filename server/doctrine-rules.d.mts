export type DoctrineRule = { id: string; why: string; test: RegExp }
export type DoctrineProblem = { file: string; line: number; rule: string; why: string; code: string }
export const RULES: DoctrineRule[]
export function checkSource(text: string, file?: string, skip?: Record<string, unknown>): DoctrineProblem[]
