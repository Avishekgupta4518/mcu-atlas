import { useMemo, useRef, useState } from 'react'
import { formatRelease, kindLabel, PHASE_COLOR, releaseYear } from '../data'
import { Poster } from './Poster'
import { Portrait } from './Portrait'
import type { Character } from '../data'
import type { DiagramColumn } from '../lib/catalog'
import { cx, phaseVar } from '../lib/cx'
import { useCascadeReveal } from '../lib/useCascadeReveal'

const PAD_X = 8
const PAD_Y = 16
const CHAR_W = 188
const CHAR_H = 248
const COL_GAP = 56
const COL_W = 248
const COL_HEAD = 28
const CARD_H = 112
const CARD_GAP = 22

type Props = {
  character: Character
  columns: DiagramColumn[]
  totalAppearances: number
  selectedTitleId: string | null
  onSelectTitle: (id: string) => void
  onResetFilters: () => void
}

export function CharacterDiagram({
  character,
  columns,
  totalAppearances,
  selectedTitleId,
  onSelectTitle,
  onResetFilters,
}: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const visibleCount = columns.reduce((sum, column) => sum + column.entries.length, 0)
  const variantCount = columns.reduce(
    (sum, column) => sum + column.entries.filter((entry) => entry.kind === 'variant').length,
    0,
  )

  return (
    <section
      className="panel diagram-panel"
      id="character-diagram"
      aria-labelledby="character-diagram-title"
    >
      <header className="diagram-head">
        <div className="diagram-intro">
          <p className="diagram-kicker">Character map</p>
          <h2 id="character-diagram-title">How {character.name} connects</h2>
          <p className="diagram-description">
            Showing {visibleCount} of {totalAppearances} appearances across {columns.length}{' '}
            {columns.length === 1 ? 'phase' : 'phases'}.
          </p>
        </div>
        <ul className="diagram-stats" aria-label="Visible diagram totals">
          <li>
            <strong>{visibleCount}</strong>
            <span>{visibleCount === 1 ? 'title' : 'titles'}</span>
          </li>
          <li>
            <strong>{columns.length}</strong>
            <span>{columns.length === 1 ? 'phase' : 'phases'}</span>
          </li>
          <li>
            <strong>{variantCount}</strong>
            <span>{variantCount === 1 ? 'variant' : 'variants'}</span>
          </li>
        </ul>
      </header>
      {columns.length === 0 ? (
        <div className="empty-block">
          <p>None of {character.name}&apos;s titles match the current filters.</p>
          <button type="button" className="solid-button" onClick={onResetFilters}>
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div className="diagram-legend" role="group" aria-label="Connection types">
            <span className="diagram-legend-item">
              <span className="diagram-legend-line" aria-hidden="true" />
              Main appearance
            </span>
            <span className="diagram-legend-item">
              <span className="diagram-legend-line is-variant" aria-hidden="true" />
              Variant or anthology
            </span>
            <span className="diagram-scroll-hint">Scroll sideways to explore</span>
          </div>
          <DiagramStage
            character={character}
            columns={columns}
            hoveredId={hoveredId}
            selectedTitleId={selectedTitleId}
            onHover={setHoveredId}
            onSelectTitle={onSelectTitle}
          />
        </>
      )}
    </section>
  )
}

function DiagramStage({
  character,
  columns,
  hoveredId,
  selectedTitleId,
  onHover,
  onSelectTitle,
}: {
  character: Character
  columns: DiagramColumn[]
  hoveredId: string | null
  selectedTitleId: string | null
  onHover: (id: string | null) => void
  onSelectTitle: (id: string) => void
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const revealKey = useMemo(
    () => `${character.id}:${columns.map((column) => column.entries.map((entry) => entry.title.id).join('.')).join('|')}`,
    [character.id, columns],
  )
  useCascadeReveal(scrollRef, '.diagram-card, .character-badge', revealKey, {
    scrollRootRef: scrollRef,
    staggerMs: 64,
    maxStagger: 8,
    threshold: 0.2,
  })

  const rows = Math.max(...columns.map((column) => column.entries.length))
  const blockHeight = COL_HEAD + rows * (CARD_H + CARD_GAP) - CARD_GAP
  const flatCount = columns.reduce((sum, column) => sum + column.entries.length, 0)
  const laneTop = 16
  const laneGap = 6
  const laneHeight = laneTop + Math.max(flatCount, 1) * laneGap + 12
  const blockTop = laneHeight
  const charTop = blockTop + Math.max(0, (blockHeight - CHAR_H) / 2)
  const height = Math.max(blockTop + blockHeight + PAD_Y, charTop + CHAR_H + PAD_Y)
  const columnsX = PAD_X + CHAR_W + 128
  const width = columnsX + columns.length * COL_W + (columns.length - 1) * COL_GAP + PAD_X
  const x1 = PAD_X + CHAR_W
  const y1 = charTop + CHAR_H / 2

  let linkIndex = 0
  const links = columns.flatMap((column, columnIndex) =>
    column.entries.map((entry, rowIndex) => {
      const cardX = columnsX + columnIndex * (COL_W + COL_GAP)
      const cardY = blockTop + COL_HEAD + rowIndex * (CARD_H + CARD_GAP)
      const x2 = cardX
      const y2 = cardY + CARD_H / 2
      const laneY = laneTop + linkIndex * laneGap
      linkIndex += 1
      const rise = x1 + 36
      const drop = x2 - 32
      return {
        id: entry.title.id,
        kind: entry.kind,
        phase: column.phase,
        d: `M ${x1} ${y1} H ${rise} V ${laneY} H ${drop} V ${y2} H ${x2}`,
      }
    }),
  )

  return (
    <div
      className="diagram-scroll"
      ref={scrollRef}
      role="region"
      aria-label={`${character.name} appearance connections`}
      tabIndex={0}
    >
      <div className="diagram-stage" style={{ width, height }}>
        <svg className="diagram-links" width={width} height={height} aria-hidden="true">
          {links.map((link, index) => {
            const quiet =
              hoveredId != null && hoveredId !== link.id && selectedTitleId !== link.id
            return (
              <path
                key={link.id}
                className={link.kind === 'variant' ? 'link-variant' : 'link-main'}
                d={link.d}
                fill="none"
                pathLength={link.kind === 'variant' ? undefined : 1}
                stroke={PHASE_COLOR[link.phase]}
                strokeWidth={link.id === hoveredId || link.id === selectedTitleId ? 3 : 2}
                strokeDasharray={link.kind === 'variant' ? '7 6' : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={quiet ? 0.15 : 0.9}
                style={{ '--i': Math.min(index, 12) } as React.CSSProperties}
              />
            )
          })}
        </svg>
        <article className="character-badge" style={{ left: PAD_X, top: charTop, width: CHAR_W, height: CHAR_H }}>
          <span className="character-badge-kicker">Character</span>
          <Portrait id={character.id} className="badge-portrait" />
          <h3>{character.name}</h3>
          {character.alias && <p>{character.alias}</p>}
        </article>
        {columns.map((column, columnIndex) => {
          const left = columnsX + columnIndex * (COL_W + COL_GAP)
          return (
            <div key={column.phase} className="diagram-column" style={{ left, top: blockTop, width: COL_W }}>
              <h3 className="column-label" style={{ color: PHASE_COLOR[column.phase], height: COL_HEAD }}>
                <span>Phase {column.phase}</span>
                <span className="column-count">{column.entries.length}</span>
              </h3>
              <div className="column-cards" style={{ gap: CARD_GAP }}>
                {column.entries.map((entry) => (
                  <button
                    key={entry.title.id}
                    type="button"
                    className={cx(
                      'diagram-card',
                      entry.title.id === selectedTitleId && 'is-selected',
                      hoveredId != null &&
                        hoveredId !== entry.title.id &&
                        entry.title.id !== selectedTitleId &&
                        'is-dimmed',
                    )}
                    style={{ ...phaseVar(PHASE_COLOR[entry.title.phase]), height: CARD_H }}
                    aria-pressed={entry.title.id === selectedTitleId}
                    onMouseEnter={() => onHover(entry.title.id)}
                    onMouseLeave={() => onHover(null)}
                    onFocus={() => onHover(entry.title.id)}
                    onBlur={() => onHover(null)}
                    onClick={() => onSelectTitle(entry.title.id)}
                  >
                    <Poster title={entry.title} className="diagram-poster" />
                    <span className="diagram-copy">
                      <span className="card-kicker">
                        {kindLabel(entry.title)} · {releaseYear(entry.title.releaseDate)}
                      </span>
                      <span className="card-title">{entry.title.name}</span>
                      <span className="card-tags">
                        {entry.kind === 'variant' && <em>Variant</em>}
                        {entry.title.storyOrder == null && <em>Off timeline</em>}
                        {entry.title.status === 'upcoming' && <em>Upcoming</em>}
                      </span>
                      <span className="sr-only">{formatRelease(entry.title.releaseDate)}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
