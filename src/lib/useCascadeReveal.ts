import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'

let revealToken = 0

type Options = {
  staggerMs?: number
  maxStagger?: number
  threshold?: number
  rootMargin?: string
  /**
   * Scroller that actually clips the items. The cascade waits until that
   * scroller is on screen, then reveals items as they enter it — including
   * a horizontal scroll. Omit it to use the viewport.
   */
  scrollRootRef?: RefObject<HTMLElement | null>
}

export function useCascadeReveal(
  scopeRef: RefObject<HTMLElement | null>,
  itemSelector: string,
  resetKey: string,
  { staggerMs = 70, maxStagger = 8, threshold = 0.18, rootMargin = '0px 48px 0px 48px', scrollRootRef }: Options = {},
) {
  const revealedRef = useRef(new WeakSet<HTMLElement>())

  // React rewrites className on render, which drops is-revealed. Put it back
  // before paint so a character selection cannot hide cards that already appeared.
  useLayoutEffect(() => {
    const scope = scopeRef.current
    if (!scope) return
    scope.querySelectorAll<HTMLElement>(itemSelector).forEach((item) => {
      if (revealedRef.current.has(item)) item.classList.add('is-revealed')
    })
  })

  useEffect(() => {
    const scope = scopeRef.current
    if (!scope) return

    const items = () => [...scope.querySelectorAll<HTMLElement>(itemSelector)]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      items().forEach((item) => {
        revealedRef.current.add(item)
        item.classList.add('is-revealed')
      })
      return
    }

    items().forEach((item) => {
      revealedRef.current.delete(item)
      item.classList.remove('is-revealed')
      item.style.removeProperty('--d')
    })

    let itemObserver: IntersectionObserver | null = null
    let frame = 0
    let batch: HTMLElement[] = []

    const flush = () => {
      frame = 0
      const pending = batch
      batch = []
      pending.sort((a, b) => {
        if (a === b) return 0
        return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
      })
      pending.forEach((item, index) => {
        const token = String(++revealToken)
        item.dataset.reveal = token
        item.style.setProperty('--d', `${Math.min(index, maxStagger) * staggerMs}ms`)
        revealedRef.current.add(item)
        item.classList.add('is-revealed')
        const onEnd = (event: Event) => {
          if (item.dataset.reveal !== token) return
          const transition = event as TransitionEvent
          if (transition.propertyName !== 'opacity' && transition.propertyName !== 'transform') return
          item.style.setProperty('--d', '0ms')
          item.removeEventListener('transitionend', onEnd)
        }
        item.addEventListener('transitionend', onEnd)
      })
    }

    const arm = () => {
      if (itemObserver) return
      itemObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            const item = entry.target as HTMLElement
            if (item.classList.contains('is-revealed')) continue
            batch.push(item)
            itemObserver?.unobserve(item)
          }
          if (batch.length && !frame) frame = requestAnimationFrame(flush)
        },
        { root: scrollRootRef?.current ?? null, rootMargin, threshold },
      )
      items().forEach((item) => itemObserver?.observe(item))
    }

    const gate = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        arm()
        gate.disconnect()
      },
      { threshold: 0, rootMargin: '0px 0px -4% 0px' },
    )
    gate.observe(scrollRootRef?.current ?? scope)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      gate.disconnect()
      itemObserver?.disconnect()
    }
  }, [scopeRef, scrollRootRef, itemSelector, resetKey, staggerMs, maxStagger, threshold, rootMargin])
}
