export type DoctrineRule = {
  id: string
  why: string
  use: string
  ref: string
  test: RegExp
  app?: boolean
  css?: boolean
  onlyIf?: RegExp
  unlessLine?: RegExp
}
export type DoctrineProblem = { file: string; line: number; column: number; rule: string; why: string; use: string; ref: string; code: string }
export const RULES: DoctrineRule[]
export const LIBRARY_EXEMPT: Record<string, Record<string, string>>
export const NOT_CHECKED: string[]
export function blankComments(src: string, css?: boolean): string
export function isLibraryCopy(file: string): boolean
export function checkSource(
  text: string,
  file?: string,
  skip?: Record<string, unknown>,
  opts?: { library?: boolean; only?: string }
): DoctrineProblem[]
export function allowsIn(text: string): { line: number; rule: string; reason: string }[]
