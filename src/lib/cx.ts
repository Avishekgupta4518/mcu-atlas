import type { CSSProperties } from 'react'

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

export function phaseVar(color: string): CSSProperties {
  return { '--phase': color } as CSSProperties
}
