import { useMemo, useRef } from 'react'
import { formatRelease, kindLabel, PHASE_COLOR, releaseYear } from '../data'
import { Poster } from './Poster'
import type { Title } from '../data'
import type { ChartSection } from '../lib/catalog'
import { cx, phaseVar } from '../lib/cx'
import { useCascadeReveal } from '../lib/useCascadeReveal'

type Props = {
  sections: ChartSection[]
  linkedIds: Set<string> | null
  selectedTitleId: string | null
  onSelectTitle: (id: string) => void
  onResetFilters: () => void
}

export function CatalogTimeline({ sections, linkedIds, selectedTitleId, onSelectTitle, onResetFilters }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const titleCount = sections.reduce(
    (total, section) => total + section.runs.reduce((count, run) => count + run.titles.length, 0),
    0,
  )
  const phaseGroupCount = sections.reduce((total, section) => total + section.runs.length, 0)
  const upcomingCount = sections.reduce(
    (total, section) =>
      total +
      section.runs.reduce((count, run) => count + run.titles.filter((title) => title.status === 'upcoming').length, 0),
    0,
  )
  const revealKey = useMemo(
    () => sections.map((section) => section.runs.map((run) => run.titles.map((title) => title.id).join('.')).join('|')).join('||'),
    [sections],
  )
  useCascadeReveal(scrollRef, '.slot', revealKey, { scrollRootRef: scrollRef, staggerMs: 72, maxStagger: 7, threshold: 0.22 })
  useCascadeReveal(scrollRef, '.phase-band', revealKey, {
    scrollRootRef: scrollRef,
    staggerMs: 90,
    maxStagger: 3,
    threshold: 0.12,
  })

  return (
    <section className="panel timeline-panel" id="catalog" aria-labelledby="catalog-heading">
      <header className="panel-head timeline-head">
        <div className="timeline-heading">
          <p className="timeline-kicker">Interactive catalog</p>
          <h2 id="catalog-heading">Explore the timeline</h2>
          <p className="timeline-description">
            {titleCount === 0 ? (
              'No titles match these filters. Reset them to see the full timeline.'
            ) : (
              <>
                Showing {titleCount} {titleCount === 1 ? 'title' : 'titles'} in {phaseGroupCount}{' '}
                {phaseGroupCount === 1 ? 'phase group' : 'phase groups'}. Select a poster to open its details.
              </>
            )}
          </p>
        </div>
        <ul className="timeline-stats" aria-label="Current chart totals">
          <li>
            <strong>{titleCount}</strong>
            <span>{titleCount === 1 ? 'title' : 'titles'}</span>
          </li>
          <li>
            <strong>{phaseGroupCount}</strong>
            <span>phase groups</span>
          </li>
          <li>
            <strong>{upcomingCount}</strong>
            <span>upcoming</span>
          </li>
        </ul>
        <ul className="legend">
          <li><span className="legend-movie" /> Movie</li>
          <li><span className="legend-series" /> Series</li>
          <li><span className="legend-soon" /> Upcoming</li>
          {linkedIds && <li><span className="legend-lit" /> Includes the selected character</li>}
        </ul>
      </header>
      {sections.length === 0 ? (
        <div className="empty-block">
          <p>Nothing in the catalog matches these filters.</p>
          <button type="button" className="solid-button" onClick={onResetFilters}>
            Reset filters
          </button>
        </div>
      ) : (
        <div
          className="timeline-scroll"
          ref={scrollRef}
          role="region"
          aria-label="Scrollable MCU timeline"
          tabIndex={0}
        >
          <p className="timeline-scroll-hint">Scroll sideways to explore the full chart</p>
          <div className="timeline">
            {sections.map((section) => {
              const sectionTitleCount = section.runs.reduce((count, run) => count + run.titles.length, 0)
              return (
                <section
                  key={section.id}
                  className={cx('saga', section.id === 'off' && 'off')}
                  data-section={section.id}
                  aria-labelledby={`saga-${section.id}-heading`}
                >
                  <header className="saga-head">
                    <div className="saga-copy">
                      <h3 id={`saga-${section.id}-heading`}>{section.label}</h3>
                      {section.hint && <p>{section.hint}</p>}
                    </div>
                    <span className="saga-count">
                      {sectionTitleCount} {sectionTitleCount === 1 ? 'title' : 'titles'}
                    </span>
                  </header>
                  <div className="saga-bands">
                    {section.runs.map((run) => (
                      <div
                        key={`${section.id}-${run.phase}-${run.titles[0]?.id}`}
                        className={`phase-band phase-${run.phase}`}
                        style={phaseVar(PHASE_COLOR[run.phase])}
                      >
                        <h4>
                          <span>Phase {run.phase}</span>
                          <span className="phase-count">{run.titles.length}</span>
                        </h4>
                        <div className="slots">
                          {run.titles.map((title) => (
                            <Slot
                              key={title.id}
                              title={title}
                              linked={linkedIds?.has(title.id) ?? false}
                              dimmed={linkedIds != null && !linkedIds.has(title.id)}
                              selected={title.id === selectedTitleId}
                              onSelect={onSelectTitle}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}

function Slot({
  title,
  linked,
  dimmed,
  selected,
  onSelect,
}: {
  title: Title
  linked: boolean
  dimmed: boolean
  selected: boolean
  onSelect: (id: string) => void
}) {
  const movie = title.kind === 'movie'
  return (
    <div className={cx('slot', dimmed && 'is-dimmed', linked && 'is-linked', selected && 'is-selected')}>
      <div className="movie-cell">{movie && <TitleNode title={title} selected={selected} placement="above" onSelect={onSelect} />}</div>
      <div className="spine-cell">
        <span className="dot" />
      </div>
      <div className="series-cell">{!movie && <TitleNode title={title} selected={selected} placement="below" onSelect={onSelect} />}</div>
    </div>
  )
}

function TitleNode({
  title,
  selected,
  placement,
  onSelect,
}: {
  title: Title
  selected: boolean
  placement: 'above' | 'below'
  onSelect: (id: string) => void
}) {
  const mark = title.status === 'upcoming' ? 'Soon' : releaseYear(title.releaseDate)
  return (
    <button
      type="button"
      className={cx('title-node', placement, title.medium, title.status)}
      aria-pressed={selected}
      title={`${title.name} · ${formatRelease(title.releaseDate)} · ${kindLabel(title)}`}
      onClick={() => onSelect(title.id)}
    >
      {placement === 'above' && <span className="node-name">{title.name}</span>}
      {placement === 'below' && <span className="node-year">{mark}</span>}
      <span className={cx('poster-frame', title.status)}>
        <Poster title={title} />
      </span>
      {placement === 'above' && <span className="node-year">{mark}</span>}
      {placement === 'below' && <span className="node-name">{title.name}</span>}
      <span className="sr-only">
        {kindLabel(title)}, phase {title.phase}, {formatRelease(title.releaseDate)}
      </span>
    </button>
  )
}
