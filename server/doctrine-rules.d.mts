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
  unless?: (hit: string, line: string) => boolean
}
export type DoctrineProblem = { file: string; line: number; column: number; rule: string; why: string; use: string; ref: string; code: string }
export const RULES: DoctrineRule[]
export const LIBRARY_EXEMPT: Record<string, Record<string, string>>
export const LIBRARY_FILES: Set<string>
export const NOT_CHECKED: string[]
/** The source with every comment blanked, newlines kept; jsx: false for .ts files, where <T> is a type. */
export function blankComments(src: string, css?: boolean, jsx?: boolean): string
/** The line the registry writes at the top of every code file it ships. */
export function libraryHeader(item: string, file?: string): string
/** A library file's fingerprint, the same however an app's tooling wrote it. */
export function libraryPrint(text: string): string
/** Whether a file is a copy of a library file, by what it holds (never by its name alone). */
export function isLibraryCopy(file: string, text?: string): boolean
export function checkSource(
  text: string,
  file?: string,
  skip?: Record<string, unknown>,
  opts?: { library?: boolean; only?: string; code?: string }
): DoctrineProblem[]
export function allowsIn(text: string): { line: number; rule: string; reason: string }[]
