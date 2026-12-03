export type TokenSuggestion = { action: "replace" | "suggest" | "none"; tokens: { name: string; class: string; cssVar?: string }[]; why: string }
export function propertyKind(property?: string): string
export function suggestToken(value: string, property: string, index: unknown): TokenSuggestion
export function suggestionFor(rule: string, code: string, index: unknown): string
