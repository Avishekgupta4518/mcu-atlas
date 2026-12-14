import { PHASE_COLOR, PHASES } from '../data'
import type { Phase } from '../data'
import type { KindFilter, MediumFilter, OrderMode } from '../lib/catalog'
import { cx, phaseVar } from '../lib/cx'

type Props = {
  order: OrderMode
  kind: KindFilter
  medium: MediumFilter
  phases: Phase[]
  filtersDirty: boolean
  shown: number
  total: number
  onOrder: (order: OrderMode) => void
  onKind: (kind: KindFilter) => void
  onMedium: (medium: MediumFilter) => void
  onTogglePhase: (phase: Phase) => void
  onAllPhases: () => void
  onResetFilters: () => void
}

export function Controls({
  order,
  kind,
  medium,
  phases,
  filtersDirty,
  shown,
  total,
  onOrder,
  onKind,
  onMedium,
  onTogglePhase,
  onAllPhases,
  onResetFilters,
}: Props) {
  const allPhasesSelected = PHASES.every((phase) => phases.includes(phase))

  return (
    <section className="toolbar panel" aria-labelledby="controls-heading">
      <div className="toolbar-head">
        <div className="toolbar-title-group">
          <span className="deck-label">Catalog controls</span>
          <h2 id="controls-heading">Sort and filter</h2>
        </div>
        <p className="match-count" aria-live="polite">
          <strong>{shown}</strong>
          <span>of {total} titles</span>
        </p>
      </div>
      <div className="toolbar-controls">
        <div className="control-group">
          <span className="control-label">Order</span>
          <div className="segment" role="group" aria-label="Order">
            <button
              type="button"
              className={cx(order === 'release' && 'is-on')}
              aria-pressed={order === 'release'}
              onClick={() => onOrder('release')}
            >
              Release order
            </button>
            <button
              type="button"
              className={cx(order === 'story' && 'is-on')}
              aria-pressed={order === 'story'}
              onClick={() => onOrder('story')}
            >
              Story order
            </button>
          </div>
        </div>
        <div className="control-group">
          <span className="control-label">Title type</span>
          <div className="segment" role="group" aria-label="Title type">
            <button type="button" className={cx(kind === 'all' && 'is-on')} aria-pressed={kind === 'all'} onClick={() => onKind('all')}>
              All
            </button>
            <button
              type="button"
              className={cx(kind === 'movie' && 'is-on')}
              aria-pressed={kind === 'movie'}
              onClick={() => onKind('movie')}
            >
              Movies
            </button>
            <button
              type="button"
              className={cx(kind === 'series' && 'is-on')}
              aria-pressed={kind === 'series'}
              onClick={() => onKind('series')}
            >
              Series
            </button>
          </div>
        </div>
        <div className="control-group">
          <span className="control-label">Format</span>
          <div className="segment" role="group" aria-label="Format">
            {(
              [
                ['all', 'All media'],
                ['live-action', 'Live-action'],
                ['animated', 'Animated'],
                ['shorts', 'Shorts'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={cx(medium === value && 'is-on')}
                aria-pressed={medium === value}
                onClick={() => onMedium(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {filtersDirty && (
          <button type="button" className="text-button reset-filters" onClick={onResetFilters}>
            Reset filters
          </button>
        )}
      </div>
      <div className="phases-row" role="group" aria-label="Filter by phase">
        <span className="control-label">Phases</span>
        <button
          type="button"
          className={cx('phase-chip all', allPhasesSelected && 'is-on')}
          aria-pressed={allPhasesSelected}
          onClick={onAllPhases}
        >
          All
        </button>
        {PHASES.map((phase) => {
          const on = phases.includes(phase)
          return (
            <button
              key={phase}
              type="button"
              className={cx('phase-chip', on && 'is-on')}
              aria-pressed={on}
              aria-label={`Toggle phase ${phase}`}
              style={phaseVar(PHASE_COLOR[phase])}
              onClick={() => onTogglePhase(phase)}
            >
              {phase}
            </button>
          )
        })}
        <p className="order-hint">
          {order === 'release'
            ? 'The order audiences first met them.'
            : 'A curated main-timeline watch order. Other universes stay in their own band.'}
        </p>
      </div>
    </section>
  )
}
