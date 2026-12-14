import { useState } from 'react'
import { characterPortraitById } from '../data'
import { cx } from '../lib/cx'

type Props = {
  id: string
  className?: string
}

export function Portrait({ id, className }: Props) {
  const portrait = characterPortraitById[id]
  const [hidden, setHidden] = useState(false)
  if (!portrait || hidden) {
    return <span className={cx('portrait', 'is-fallback', className)} aria-hidden="true" />
  }
  return (
    <img
      className={cx('portrait', portrait.crop === 'right' ? 'crop-right' : 'crop-left', className)}
      src={portrait.src}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setHidden(true)}
    />
  )
}
