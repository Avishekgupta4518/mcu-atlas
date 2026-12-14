import { useEffect, useRef } from 'react'
import {
  charactersForTitle,
  formatRelease,
  kindLabel,
  mediumLabel,
  PHASE_COLOR,
  releaseRank,
  releaseYear,
  titles,
} from '../data'
import type { Title } from '../data'
import { Poster } from './Poster'
import { Portrait } from './Portrait'
import { TitleReviews } from './TitleReviews'

type Props = {
  title: Title
  onClose: () => void
  onSelectCharacter: (id: string) => void
}

export function DetailPanel({ title, onClose, onSelectCharacter }: Props) {
  const people = charactersForTitle(title.id)
  const rank = releaseRank.get(title.id)
  const dialogRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()

    function trapTab(event: KeyboardEvent) {
      if (event.key !== 'Tab') return
      const dialog = dialogRef.current
      if (!dialog) return
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0)
      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (!first || !last) {
        event.preventDefault()
        dialog.focus()
      } else if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const dialog = dialogRef.current
    dialog?.addEventListener('keydown', trapTab)
    return () => {
      dialog?.removeEventListener('keydown', trapTab)
      document.body.style.overflow = previous
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [])

  return (
    <div className="detail-backdrop" onClick={onClose}>
      <aside
        className="panel detail-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        aria-describedby="detail-summary"
        tabIndex={-1}
        ref={dialogRef}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="detail-top">
          <p className="detail-kicker" style={{ color: PHASE_COLOR[title.phase] }}>
            <span>Phase {title.phase}</span>
            <span>{kindLabel(title)}</span>
            <span>{mediumLabel(title)}</span>
          </p>
          <button
            type="button"
            className="detail-close"
            aria-label={`Close details for ${title.name}`}
            onClick={onClose}
          >
            Close
          </button>
        </header>
        <div className="detail-hero">
          <Poster title={title} className="detail-poster" />
          <div className="detail-heading">
            <h2 id="detail-title">{title.name}</h2>
            <p className="detail-date">
              {releaseYear(title.releaseDate)} · {formatRelease(title.releaseDate)}
              {title.status === 'upcoming' && <span className="detail-status">Upcoming</span>}
            </p>
          </div>
        </div>
        <div className="detail-body">
          <p className="detail-summary" id="detail-summary">{title.summary}</p>
          <dl className="detail-facts">
            <div>
              <dt>Release order</dt>
              <dd>
                {rank ?? '—'} of {titles.length}
              </dd>
            </div>
            <div>
              <dt>Story order</dt>
              <dd>{title.storyOrder == null ? 'Off the main timeline' : `${title.storyOrder} on the main timeline`}</dd>
            </div>
          </dl>
          {title.status === 'upcoming' && (
            <p className="detail-note">
              This title has not been released yet, so the character chart leaves it unlinked.
            </p>
          )}
          {title.storyOrder == null && (
            <p className="detail-note">
              Story order keeps this title in the off-timeline band instead of assigning it a year on the main path.
            </p>
          )}
          <TitleReviews key={title.id} titleId={title.id} titleName={title.name} />
          <h3>Tracked characters</h3>
          {people.length === 0 ? (
            <p className="detail-note">None of the tracked characters have a logged appearance here.</p>
          ) : (
            <ul className="people-list">
              {people.map(({ character, kind }) => (
                <li key={character.id}>
                  <button
                    type="button"
                    aria-label={`Show ${character.name} in the character chart${kind === 'variant' ? ', variant appearance' : ''}`}
                    onClick={() => onSelectCharacter(character.id)}
                  >
                    <Portrait id={character.id} />
                    <span className="person-copy">
                      <span className="person-name">{character.name}</span>
                      {character.alias && <span className="alias">{character.alias}</span>}
                      {kind === 'variant' && <em>Variant</em>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  )
}
