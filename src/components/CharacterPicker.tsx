import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { Character } from '../data'
import { Portrait } from './Portrait'
import { cx } from '../lib/cx'

type Props = {
  characters: Character[]
  selectedId: string | null
  onSelect: (id: string | null) => void
}

export function CharacterPicker({ characters, selectedId, onSelect }: Props) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const inputId = `${listId}-search`
  const selected = characters.find((character) => character.id === selectedId) ?? null

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return characters
    return characters.filter((character) => {
      const alias = character.alias?.toLowerCase() ?? ''
      return character.name.toLowerCase().includes(needle) || alias.includes(needle)
    })
  }, [characters, query])

  function selectCharacter(id: string) {
    onSelect(id)
    setQuery('')
    setOpen(false)
    setActiveIndex(0)
  }

  useEffect(() => {
    if (!open) return
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [open])

  return (
    <div className="picker" ref={rootRef}>
      <label className="picker-label" htmlFor={inputId}>
        <span>Choose a character</span>
        <span className="picker-available">
          {characters.length} {characters.length === 1 ? 'character' : 'characters'} available
        </span>
      </label>
      <div className={cx('picker-box', open && 'is-open')}>
        {selected && <Portrait id={selected.id} className="picker-avatar" />}
        <svg className="picker-search-icon" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="5.5" />
          <path d="m13 13 4 4" />
        </svg>
        <input
          id={inputId}
          role="combobox"
          aria-expanded={open}
          aria-controls={matches.length > 0 ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={open && matches[activeIndex] ? `${listId}-option-${matches[activeIndex].id}` : undefined}
          autoComplete="off"
          placeholder={selected ? `${selected.name}${selected.alias ? ` · ${selected.alias}` : ''}` : 'Search by name or alias'}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
            setOpen(true)
          }}
          onFocus={() => {
            const selectedIndex = matches.findIndex((character) => character.id === selectedId)
            setActiveIndex(selectedIndex < 0 ? 0 : selectedIndex)
            setOpen(true)
          }}
          onBlur={(event) => {
            if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              setOpen(false)
              return
            }

            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              if (!open) {
                setOpen(true)
                setActiveIndex(event.key === 'ArrowDown' ? 0 : Math.max(matches.length - 1, 0))
              } else if (matches.length > 0) {
                setActiveIndex((index) =>
                  (index + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length,
                )
              }
              return
            }

            if (event.key === 'Enter' && open) {
              const activeCharacter = matches[activeIndex] ?? matches[0]
              if (activeCharacter) {
                event.preventDefault()
                selectCharacter(activeCharacter.id)
              }
            }
          }}
        />
        {selected && (
          <button
            type="button"
            className="picker-clear"
            aria-label={`Clear selected character, ${selected.name}`}
            onClick={() => {
              onSelect(null)
              setQuery('')
              setOpen(false)
            }}
          >
            Clear
          </button>
        )}
        <div className="picker-list" hidden={!open}>
          {matches.length === 0 ? (
            <p className="picker-empty" role="status">No character matches that search.</p>
          ) : (
            <ul id={listId} className="picker-options" role="listbox">
              {matches.map((character, index) => (
                <li
                  key={character.id}
                  id={`${listId}-option-${character.id}`}
                  className={cx(
                    'picker-option',
                    character.id === selectedId && 'is-selected',
                    index === activeIndex && 'is-active',
                  )}
                  role="option"
                  aria-selected={character.id === selectedId}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => selectCharacter(character.id)}
                >
                  <Portrait id={character.id} />
                  <span className="picker-name">{character.name}</span>
                  {character.alias && <span className="picker-alias">{character.alias}</span>}
                  <span className="picker-appearances">
                    {character.appearances.length} {character.appearances.length === 1 ? 'title' : 'titles'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <span className="sr-only" role="status" aria-live="polite">
          {open
            ? matches.length === 0
              ? 'No characters found.'
              : `${matches.length} ${matches.length === 1 ? 'character' : 'characters'} found. Use arrow keys to navigate.`
            : ''}
        </span>
      </div>
    </div>
  )
}
