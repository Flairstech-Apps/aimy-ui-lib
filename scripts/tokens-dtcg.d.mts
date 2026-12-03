/** A DTCG token tree: groups of tokens, each { $type, $value, $extensions }. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- a token tree is JSON of any depth; its shape is the DTCG format
type Tree = Record<string, any>
export function buildTokens(): { tokens: Tree; light: Tree; resolver: Tree; index: Record<string, unknown>[] }
export function colourValue(css: string): { colorSpace: string; components: number[]; alpha?: number; hex: string } | null
