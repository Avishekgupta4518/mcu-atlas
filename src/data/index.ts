import { characters } from './characters'
import { characterPortraitById } from './character-portraits'
import { posterSrcById } from './posters'
import { titles } from './titles'
import type { AppearanceKind, Character, Title } from './types'

export type { Appearance, AppearanceKind, Character, Kind, Medium, Phase, Title, TitleStatus } from './types'
export { DATA_CUTOFF, PHASE_COLOR, PHASES } from './types'
export { characters, titles }
export { characterPortraitById, posterSrcById }

function validate(): void {
  const ids = new Set<string>()
  for (const title of titles) {
    if (ids.has(title.id)) throw new Error(`Duplicate title id ${title.id}`)
    ids.add(title.id)
  }

  const movies = titles.filter((title) => title.kind === 'movie').length
  const series = titles.filter((title) => title.kind === 'series').length
  if (titles.length !== 65 || movies !== 39 || series !== 26) {
    throw new Error(`Unexpected catalog size: ${titles.length} titles, ${movies} movies, ${series} series`)
  }
  for (const title of titles) {
    if (!posterSrcById[title.id]) throw new Error(`Missing poster for ${title.id}`)
  }

  const orders = titles
    .map((title) => title.storyOrder)
    .filter((order): order is number => order != null)
    .sort((a, b) => a - b)
  orders.forEach((order, index) => {
    if (order !== index + 1) throw new Error(`Story order breaks at ${order}`)
  })

  const characterIds = new Set<string>()
  for (const character of characters) {
    if (characterIds.has(character.id)) throw new Error(`Duplicate character id ${character.id}`)
    characterIds.add(character.id)
    if (character.appearances.length === 0) throw new Error(`${character.id} has no appearances`)
    const seen = new Set<string>()
    for (const appearance of character.appearances) {
      if (!ids.has(appearance.titleId)) {
        throw new Error(`${character.id} links unknown title ${appearance.titleId}`)
      }
      if (seen.has(appearance.titleId)) {
        throw new Error(`${character.id} links ${appearance.titleId} twice`)
      }
      seen.add(appearance.titleId)
    }
  }

  for (const character of characters) {
    if (!characterPortraitById[character.id]) throw new Error(`Missing portrait for ${character.id}`)
  }

  const doomsdayLinked = characters.some((character) =>
    character.appearances.some((appearance) => appearance.titleId === 'avengers-doomsday'),
  )
  if (doomsdayLinked) throw new Error('Doomsday must not have character links')

  const shangChi = characters.find((character) => character.id === 'shang-chi')
  if (
    !shangChi ||
    shangChi.appearances.length !== 1 ||
    shangChi.appearances[0]?.titleId !== 'shang-chi' ||
    shangChi.appearances[0]?.kind !== 'main'
  ) {
    throw new Error('Shang-Chi should have exactly one film')
  }

  const loki = characters.find((character) => character.id === 'loki')
  if (!loki || !loki.appearances.some((appearance) => appearance.kind === 'variant')) {
    throw new Error('Loki should include a variant appearance')
  }
}

validate()

export const titlesById = new Map(titles.map((title) => [title.id, title]))

export const charactersByName = [...characters].sort((a, b) => a.name.localeCompare(b.name))

export const releaseRank = new Map(
  [...titles]
    .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate) || a.name.localeCompare(b.name))
    .map((title, index) => [title.id, index + 1]),
)

const charactersByTitle = new Map<string, { character: Character; kind: AppearanceKind }[]>()
for (const character of characters) {
  for (const appearance of character.appearances) {
    const list = charactersByTitle.get(appearance.titleId) ?? []
    list.push({ character, kind: appearance.kind })
    charactersByTitle.set(appearance.titleId, list)
  }
}
for (const list of charactersByTitle.values()) {
  list.sort((a, b) => a.character.name.localeCompare(b.character.name))
}

export function charactersForTitle(titleId: string): { character: Character; kind: AppearanceKind }[] {
  return charactersByTitle.get(titleId) ?? []
}

export function characterById(id: string | null): Character | null {
  if (!id) return null
  return characters.find((character) => character.id === id) ?? null
}

export function formatRelease(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function releaseYear(iso: string): string {
  return iso.slice(0, 4)
}

export function kindLabel(title: Title): string {
  return title.kind === 'movie' ? 'Movie' : 'Series'
}

export function mediumLabel(title: Title): string {
  if (title.medium === 'live-action') return 'Live-action'
  if (title.medium === 'animated') return 'Animated'
  return 'Shorts'
}
