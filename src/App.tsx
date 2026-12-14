import { useEffect, useMemo, useState } from 'react'
import { CharacterDiagram } from './components/CharacterDiagram'
import { CharacterPicker } from './components/CharacterPicker'
import { Portrait } from './components/Portrait'
import { CatalogTimeline } from './components/CatalogTimeline'
import { Controls } from './components/Controls'
import { DetailPanel } from './components/DetailPanel'
import { FeedbackForm } from './components/FeedbackForm'
import { HeroOpening } from './components/HeroOpening'
import { OrderedList } from './components/OrderedList'
import {
  characterById,
  characters,
  charactersByName,
  DATA_CUTOFF,
  PHASES,
  titles,
  titlesById,
} from './data'
import type { Phase } from './data'
import { buildChart, buildDiagram, filterTitles, flattenChart } from './lib/catalog'
import type { KindFilter, MediumFilter, OrderMode } from './lib/catalog'

function characterFromUrl(): string | null {
  const id = new URLSearchParams(window.location.search).get('character')
  return characterById(id)?.id ?? null
}

export default function App() {
  const [order, setOrder] = useState<OrderMode>('release')
  const [kind, setKind] = useState<KindFilter>('all')
  const [medium, setMedium] = useState<MediumFilter>('all')
  const [phases, setPhases] = useState<Phase[]>([...PHASES])
  const [characterId, setCharacterId] = useState<string | null>(characterFromUrl)
  const [titleId, setTitleId] = useState<string | null>(null)
  const [scrollToDiagram, setScrollToDiagram] = useState(false)

  useEffect(() => {
    const url = new URL(window.location.href)
    if (characterId) url.searchParams.set('character', characterId)
    else url.searchParams.delete('character')
    const next = `${url.pathname}${url.search}${url.hash}`
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
    if (next !== current) window.history.replaceState(null, '', next)
  }, [characterId])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setTitleId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const filters = useMemo(() => ({ kind, medium, phases }), [kind, medium, phases])
  const filtered = useMemo(() => filterTitles(titles, filters), [filters])
  const sections = useMemo(() => buildChart(filtered, order), [filtered, order])
  const ordered = useMemo(() => flattenChart(sections), [sections])
  const character = characterById(characterId)
  const linkedIds = useMemo(
    () => (character ? new Set(character.appearances.map((appearance) => appearance.titleId)) : null),
    [character],
  )
  const listTitles = useMemo(
    () => (linkedIds ? ordered.filter((title) => linkedIds.has(title.id)) : ordered),
    [ordered, linkedIds],
  )
  const visibleIds = useMemo(() => new Set(filtered.map((title) => title.id)), [filtered])
  const columns = useMemo(
    () => (character ? buildDiagram(character, visibleIds, order) : []),
    [character, visibleIds, order],
  )
  const selectedTitle = titleId ? titlesById.get(titleId) ?? null : null
  const filtersDirty = kind !== 'all' || medium !== 'all' || phases.length !== PHASES.length

  const movieCount = titles.filter((title) => title.kind === 'movie' && title.status === 'released').length
  const seriesCount = titles.filter((title) => title.kind === 'series').length
  const upcomingCount = titles.filter((title) => title.status === 'upcoming').length

  useEffect(() => {
    if (!scrollToDiagram || !characterId) return
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    document.getElementById('character-diagram')?.scrollIntoView({ behavior, block: 'start' })
    setScrollToDiagram(false)
  }, [scrollToDiagram, characterId])

  function openCharacter(id: string) {
    setCharacterId(id)
    setTitleId(null)
    setScrollToDiagram(true)
  }
  function togglePhase(phase: Phase) {
    setPhases((current) =>
      current.includes(phase)
        ? current.filter((item) => item !== phase)
        : [...current, phase].sort((a, b) => a - b),
    )
  }

  function resetFilters() {
    setKind('all')
    setMedium('all')
    setPhases([...PHASES])
  }

  return (
    <>
      <a className="skip" href="#catalog">
        Skip to chart
      </a>
      <div className="app" id="page-top">
        <header className="hero" aria-labelledby="page-title">
          <HeroOpening />
          <div className="hero-shade" aria-hidden="true" />
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-inner">
            <div className="hero-logo-frame">
              <img className="hero-logo" src="/marvel-studios-logo.png" alt="Marvel Studios" />
            </div>
            <p className="hero-kicker">The Marvel Cinematic Universe</p>
            <h1 id="page-title">MCU Atlas</h1>
            <p className="lede">
              Every theatrical film and Disney+ series through {DATA_CUTOFF}, laid out in release and
              story order. Choose a character to see the stories they connect.
            </p>
            <ul className="stats">
              <li>
                <strong>{movieCount}</strong>
                <span>released movies</span>
              </li>
              <li>
                <strong>{seriesCount}</strong>
                <span>series seasons</span>
              </li>
              <li>
                <strong>{upcomingCount}</strong>
                <span>upcoming</span>
              </li>
              <li>
                <strong>{characters.length}</strong>
                <span>characters</span>
              </li>
            </ul>
            <a className="hero-cta" href="#catalog">
              Explore the timeline
            </a>
          </div>
        </header>

        <main id="main-content">
          <div className="command-deck">
            <Controls
              order={order}
              kind={kind}
              medium={medium}
              phases={phases}
              filtersDirty={filtersDirty}
              shown={filtered.length}
              total={titles.length}
              onOrder={setOrder}
              onKind={setKind}
              onMedium={setMedium}
              onTogglePhase={togglePhase}
              onAllPhases={() => setPhases([...PHASES])}
              onResetFilters={resetFilters}
            />

            <section className="picker-row panel" aria-label="Character">
              <CharacterPicker characters={charactersByName} selectedId={characterId} onSelect={setCharacterId} />
              {character ? (
                <p className="picker-status" role="status">
                  <Portrait id={character.id} className="status-avatar" />
                  <span>
                    Highlighted titles include {character.name}. The list below is narrowed to those appearances.
                  </span>
                </p>
              ) : (
                <p className="picker-idle">
                  Choose a hero or villain. The chart highlights their stories, and the list keeps only those titles.
                </p>
              )}
            </section>
          </div>

          <CatalogTimeline
            sections={sections}
            linkedIds={linkedIds}
            selectedTitleId={selectedTitle?.id ?? null}
            onSelectTitle={setTitleId}
            onResetFilters={resetFilters}
          />

          {character && (
            <CharacterDiagram
              character={character}
              columns={columns}
              totalAppearances={character.appearances.length}
              selectedTitleId={selectedTitle?.id ?? null}
              onSelectTitle={setTitleId}
              onResetFilters={resetFilters}
            />
          )}

          <div className="lower">
            <OrderedList
              titles={listTitles}
              selectedTitleId={selectedTitle?.id ?? null}
              characterName={character?.name ?? null}
              onSelectTitle={setTitleId}
            />
          </div>
        </main>
        {selectedTitle && (
          <DetailPanel title={selectedTitle} onClose={() => setTitleId(null)} onSelectCharacter={openCharacter} />
        )}
        <footer className="site-footer">
          <FeedbackForm />
          <p className="disclaimer">
            Disclaimer: Marvel, its characters, and its artwork belong to Marvel. This fan chart is not affiliated with or endorsed by Marvel or Disney. It is a fan-made project and is not intended to be used for commercial purposes. All rights reserved to Marvel.
          </p>
          <div className="footer-bottom">
            <p className="credit">
              Made with ❤️ & for fun by{' '}
              <a href="https://www.avishekgupta.com.np/" target="_blank" rel="noreferrer">
                Avishek
              </a>
            </p>
            <a className="back-to-top" href="#page-top">
              Back to top ↑
            </a>
          </div>
        </footer>
      </div>
    </>
  )
}
