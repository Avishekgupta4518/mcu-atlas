import { useMemo, useRef } from 'react'
import { formatRelease, kindLabel, mediumLabel, PHASE_COLOR } from '../data'
import type { Title } from '../data'
import { cx, phaseVar } from '../lib/cx'
import { useCascadeReveal } from '../lib/useCascadeReveal'
import { Poster } from './Poster'

type Props = {
  titles: Title[]
  selectedTitleId: string | null
  characterName: string | null
  onSelectTitle: (id: string) => void
}

export function OrderedList({ titles, selectedTitleId, characterName, onSelectTitle }: Props) {
  const listRef = useRef<HTMLOListElement>(null)
  const revealKey = useMemo(() => titles.map((title) => title.id).join('|'), [titles])
  useCascadeReveal(listRef, '.title-card', revealKey, {
    staggerMs: 80,
    maxStagger: 6,
    threshold: 0.22,
    rootMargin: '0px 0px -32px 0px',
  })

  return (
    <section className="panel list-panel" aria-labelledby="ordered-list-heading">
      <header className="panel-head list-head">
        <div className="list-heading">
          <p className="list-eyebrow">Catalog index</p>
          <h2 id="ordered-list-heading">{characterName ? `${characterName}'s appearances` : 'Titles at a glance'}</h2>
          <p className="list-description">
            {characterName
              ? `Titles featuring ${characterName}, in the order shown above.`
              : 'A compact index of every title in the current chart order.'}
          </p>
        </div>
        <p className="list-count">
          <strong>{titles.length}</strong>
          <span>{titles.length === 1 ? 'title' : 'titles'}</span>
        </p>
      </header>
      {titles.length === 0 ? (
        <div className="empty-block">
          <p>
            {characterName
              ? `No ${characterName} appearances match the current filters.`
              : 'The current filters leave this list empty.'}
          </p>
        </div>
      ) : (
        <ol
          className="title-list"
          ref={listRef}
          aria-label={`Titles in current chart order${characterName ? ` for ${characterName}` : ''}`}
        >
          {titles.map((title, index) => (
            <li key={title.id}>
              <button
                type="button"
                className={cx('title-card', title.id === selectedTitleId && 'is-selected')}
                style={phaseVar(PHASE_COLOR[title.phase])}
                aria-pressed={title.id === selectedTitleId}
                aria-label={`Open details for ${title.name}`}
                onClick={() => onSelectTitle(title.id)}
              >
                <Poster title={title} className="list-poster" />
                <span className="list-copy">
                  <span className="list-kicker">
                    <span className="list-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="list-type">{kindLabel(title)}</span>
                    <span className="list-phase">Phase {title.phase}</span>
                  </span>
                  <span className="list-name">{title.name}</span>
                  <span className="list-meta">{formatRelease(title.releaseDate)} · {mediumLabel(title)}</span>
                  {(title.storyOrder == null || title.status === 'upcoming') && (
                    <span className="list-tags">
                      {title.storyOrder == null && <span>Off timeline</span>}
                      {title.status === 'upcoming' && <span className="is-upcoming">Upcoming</span>}
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
