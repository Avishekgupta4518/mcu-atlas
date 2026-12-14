import { titlesById } from '../data'
import type { AppearanceKind, Character, Kind, Medium, Phase, Title } from '../data'

export type OrderMode = 'release' | 'story'
export type KindFilter = 'all' | Kind
export type MediumFilter = 'all' | Medium

export type Filters = {
  kind: KindFilter
  medium: MediumFilter
  phases: Phase[]
}

export type PhaseRun = {
  phase: Phase
  titles: Title[]
}

export type ChartSection = {
  id: string
  label: string
  hint?: string
  runs: PhaseRun[]
}

export type DiagramEntry = {
  title: Title
  kind: AppearanceKind
}

export type DiagramColumn = {
  phase: Phase
  entries: DiagramEntry[]
}

export function byRelease(a: Title, b: Title): number {
  return a.releaseDate.localeCompare(b.releaseDate) || a.name.localeCompare(b.name)
}

export function matchesFilters(title: Title, filters: Filters): boolean {
  if (filters.kind !== 'all' && title.kind !== filters.kind) return false
  if (filters.medium !== 'all' && title.medium !== filters.medium) return false
  if (!filters.phases.includes(title.phase)) return false
  return true
}

export function filterTitles(list: Title[], filters: Filters): Title[] {
  return list.filter((title) => matchesFilters(title, filters))
}

function phaseRuns(list: Title[]): PhaseRun[] {
  const runs: PhaseRun[] = []
  for (const title of list) {
    const last = runs[runs.length - 1]
    if (last && last.phase === title.phase) last.titles.push(title)
    else runs.push({ phase: title.phase, titles: [title] })
  }
  return runs
}

export function buildChart(list: Title[], order: OrderMode): ChartSection[] {
  if (order === 'release') {
    const infinity = list.filter((title) => title.phase <= 3).sort(byRelease)
    const multiverse = list.filter((title) => title.phase >= 4).sort(byRelease)
    const sections: ChartSection[] = []
    if (infinity.length) {
      sections.push({
        id: 'infinity',
        label: 'Infinity Saga',
        hint: 'Phases 1–3',
        runs: phaseRuns(infinity),
      })
    }
    if (multiverse.length) {
      sections.push({
        id: 'multiverse',
        label: 'Multiverse Saga',
        hint: 'Phases 4–6',
        runs: phaseRuns(multiverse),
      })
    }
    return sections
  }

  const main = list
    .filter((title) => title.storyOrder != null)
    .sort((a, b) => (a.storyOrder ?? 0) - (b.storyOrder ?? 0))
  const off = list.filter((title) => title.storyOrder == null).sort(byRelease)
  const sections: ChartSection[] = []
  if (main.length) {
    sections.push({
      id: 'main',
      label: 'Main timeline',
      hint: 'Watch order. Phase colors follow production phases, so a later phase can sit early.',
      runs: phaseRuns(main),
    })
  }
  if (off.length) {
    sections.push({
      id: 'off',
      label: 'Off the main timeline',
      hint: 'Anthologies, variants, and other universes, in release order.',
      runs: phaseRuns(off),
    })
  }
  return sections
}

export function flattenChart(sections: ChartSection[]): Title[] {
  return sections.flatMap((section) => section.runs.flatMap((run) => run.titles))
}

export function compareInOrder(a: Title, b: Title, order: OrderMode): number {
  if (order === 'release') return byRelease(a, b)
  if (a.storyOrder != null && b.storyOrder != null) return a.storyOrder - b.storyOrder
  if (a.storyOrder != null) return -1
  if (b.storyOrder != null) return 1
  return byRelease(a, b)
}

export function buildDiagram(character: Character, visibleIds: Set<string>, order: OrderMode): DiagramColumn[] {
  const entries: DiagramEntry[] = []
  for (const appearance of character.appearances) {
    if (!visibleIds.has(appearance.titleId)) continue
    const title = titlesById.get(appearance.titleId)
    if (title) entries.push({ title, kind: appearance.kind })
  }

  const byPhase = new Map<Phase, DiagramEntry[]>()
  for (const entry of entries) {
    const list = byPhase.get(entry.title.phase) ?? []
    list.push(entry)
    byPhase.set(entry.title.phase, list)
  }

  return [...byPhase.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([phase, column]) => ({
      phase,
      entries: column.sort((a, b) => compareInOrder(a.title, b.title, order)),
    }))
}
