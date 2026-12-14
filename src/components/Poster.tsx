import { useState } from 'react'
import { posterSrcById } from '../data'
import type { Title } from '../data'
import { cx } from '../lib/cx'

export function posterSrc(id: string): string {
  return posterSrcById[id] ?? ''
}

type Props = {
  title: Title
  className?: string
}

export function Poster({ title, className }: Props) {
  const [hidden, setHidden] = useState(false)
  if (hidden) {
    return <span className={cx('poster', 'is-fallback', className)} aria-hidden="true" />
  }
  return (
    <img
      className={cx('poster', className)}
      src={posterSrc(title.id)}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setHidden(true)}
    />
  )
}
