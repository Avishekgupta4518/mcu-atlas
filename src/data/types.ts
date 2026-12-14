export type Kind = 'movie' | 'series'
export type Medium = 'live-action' | 'animated' | 'shorts'
export type Phase = 1 | 2 | 3 | 4 | 5 | 6
export type AppearanceKind = 'main' | 'variant'
export type TitleStatus = 'released' | 'upcoming'

export type Title = {
  id: string
  name: string
  kind: Kind
  medium: Medium
  phase: Phase
  releaseDate: string
  storyOrder: number | null
  status: TitleStatus
  summary: string
}

export type Appearance = {
  titleId: string
  kind: AppearanceKind
}

export type Character = {
  id: string
  name: string
  alias?: string
  appearances: Appearance[]
}

export const PHASES: Phase[] = [1, 2, 3, 4, 5, 6]

export const PHASE_COLOR: Record<Phase, string> = {
  1: '#e23d2b',
  2: '#e0a045',
  3: '#3d8bfd',
  4: '#b07cff',
  5: '#2fbfa0',
  6: '#ff6b8a',
}

export const DATA_CUTOFF = '9 December 2026'
