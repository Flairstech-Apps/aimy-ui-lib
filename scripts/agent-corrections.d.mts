export type Commit = { hash: string; time: number; agent: boolean; files: string[] }
export function commitsOf(repo: string, since: string): Commit[]
export function corrections(commits: Commit[], days?: number): { agent: string; person: string; file: string; hours: number }[]
