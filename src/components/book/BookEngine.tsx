import { useCallback, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import type { Ref } from 'react'
import type { BookPagePlan, BookSection, PageId } from '../../data/bookLayout'
import { getBookView, navigate } from '../../lib/bookState'
import type { NavigationAction, ReadingMode } from '../../lib/bookState'
import { swipeDirection, WheelTurnGate } from '../../lib/bookGestures'
import type { Direction } from '../../lib/bookGestures'
import { BookPage } from './BookPage'

export type BookEngineHandle = { request: (action: NavigationAction) => void; cancelPendingTurn: () => void }
type Props = {
  ref: Ref<BookEngineHandle>
  position: PageId
  mode: ReadingMode
  onConfirm: (position: PageId) => void
  onBusyChange: (busy: boolean) => void
  onSelect: (section: BookSection) => void
  paused: boolean
}
type Turn = { from: PageId; to: PageId; mode: ReadingMode; direction: Direction; restoreFocus: boolean }
type TouchStart = { id: number; x: number; y: number; time: number }
// Artwork buttons explicitly permit wheel/swipe navigation. Other controls stay protected.
const protectedTarget = 'a, button:not([data-book-artwork]), input, textarea, select, [contenteditable="true"], [data-no-navigation]'
const hasSelection = () => Boolean(window.getSelection()?.toString())
const isProtected = (target: EventTarget | null) => target instanceof Element && Boolean(target.closest(protectedTarget))

// StPageFlip 2.0.7 was rejected after its destroy() leaked a RAF loop and resize
// listener (see PROGRESS). This bounded HTML fallback owns only native Web
// Animations and local listeners. All turning/pairing code stays at this boundary.
export function BookEngine({ ref, position, mode, onConfirm, onBusyChange, onSelect, paused }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const leafRef = useRef<HTMLDivElement>(null)
  const animations = useRef<Animation[]>([])
  const busy = useRef(false)
  const wheelGate = useRef(new WheelTurnGate())
  const previousMode = useRef(mode)
  const [turn, setTurn] = useState<Turn | null>(null)

  const cancelTurn = useCallback(() => {
    for (const animation of animations.current) animation.cancel()
    animations.current = []
    busy.current = false
    setTurn(null)
    onBusyChange(false)
  }, [onBusyChange])

  const request = useCallback((action: NavigationAction) => {
    // Requests during a turn are dropped, never queued. Only finish confirms state.
    if (paused || busy.current) return
    const to = navigate(position, action.type === 'step' || action.type === 'edge' ? { ...action, mode } : action)
    if (to === position) return
    const fromIndex = getBookView(position, mode).index
    const toIndex = getBookView(to, mode).index
    if (fromIndex === toIndex || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) {
      onConfirm(to)
      return
    }
    busy.current = true
    onBusyChange(true)
    setTurn({ from: position, to, mode, direction: toIndex > fromIndex ? 1 : -1, restoreFocus: Boolean(frameRef.current?.contains(document.activeElement)) })
  }, [position, mode, onConfirm, onBusyChange, paused])
  useImperativeHandle(ref, () => ({ request, cancelPendingTurn: cancelTurn }), [request, cancelTurn])

  useLayoutEffect(() => {
    if (!turn || !leafRef.current) return
    const forward = turn.direction === 1
    const single = turn.mode === 'single'
    const start = single && !forward ? -180 : 0
    const end = single ? (forward ? -180 : 0) : (forward ? -180 : 180)
    const angle = (value: number) => `rotateY(${value}deg)`
    const animation = leafRef.current.animate([
      { transform: angle(start) },
      { transform: angle((start + end) / 2), offset: .5 },
      { transform: angle(end) },
    ], { duration: 720, easing: 'cubic-bezier(.42, 0, .25, 1)', fill: 'both' })
    const shading = Array.from(leafRef.current.querySelectorAll('.turn-shading')).map((element) => element.animate(
      [{ opacity: 0 }, { opacity: .22, offset: .5 }, { opacity: 0 }],
      { duration: 720, easing: 'ease-in-out', fill: 'both' },
    ))
    animations.current = [animation, ...shading]
    const confirm = () => {
      if (!busy.current) return
      onConfirm(turn.to)
      busy.current = false
      onBusyChange(false)
      setTurn(null)
      if (turn.restoreFocus) frameRef.current?.focus({ preventScroll: true })
    }
    animation.addEventListener('finish', confirm, { once: true })
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const reduce = () => { if (media.matches) animation.finish() }
    media.addEventListener('change', reduce)
    return () => {
      animation.removeEventListener('finish', confirm)
      media.removeEventListener('change', reduce)
      for (const item of [animation, ...shading]) item.cancel()
      animations.current = []
    }
  }, [turn, onConfirm, onBusyChange])

  // Resize cancels an unfinished request and retains the last confirmed anchor.
  useLayoutEffect(() => {
    let needsModeReset = previousMode.current !== mode
    previousMode.current = mode
    const viewport = viewportRef.current!
    let previous = viewport.getBoundingClientRect()
    const observer = new ResizeObserver(() => {
      const next = viewport.getBoundingClientRect()
      if (needsModeReset || (busy.current && (Math.abs(next.width - previous.width) > 1 || Math.abs(next.height - previous.height) > 1))) cancelTurn()
      needsModeReset = false
      previous = next
    })
    observer.observe(viewport)
    return () => {
      observer.disconnect()
      for (const animation of animations.current) animation.cancel()
      animations.current = []
      busy.current = false
    }
  }, [mode, cancelTurn])

  useLayoutEffect(() => {
    const frame = frameRef.current!
    const gate = wheelGate.current
    let touch: TouchStart | null = null
    const wheel = (event: WheelEvent) => {
      if (paused || mode !== 'spread') return
      const now = performance.now()
      if (isProtected(event.target) || hasSelection()) { gate.block(now); return }
      const result = gate.consume(event, now, busy.current, frame.clientHeight)
      if (result.capture && event.cancelable) event.preventDefault()
      if (result.direction) request({ type: 'step', direction: result.direction, mode })
    }
    const start = (event: TouchEvent) => {
      touch = null
      if (paused || mode !== 'single' || busy.current || event.touches.length !== 1 || isProtected(event.target) || hasSelection()) return
      const point = event.touches[0]
      touch = { id: point.identifier, x: point.clientX, y: point.clientY, time: performance.now() }
    }
    const move = (event: TouchEvent) => {
      if (!touch) return
      if (event.touches.length !== 1 || hasSelection()) { touch = null; return }
      const point = event.touches[0]
      const dx = Math.abs(point.clientX - touch.x), dy = Math.abs(point.clientY - touch.y)
      if (dy > 18 && dy > dx * 1.4) touch = null
      else if (dx > 18 && dx > dy * 1.4 && event.cancelable) event.preventDefault()
    }
    const end = (event: TouchEvent) => {
      if (!touch) return
      const initial = touch
      touch = null
      if (event.touches.length || hasSelection()) return
      const point = Array.from(event.changedTouches).find((item) => item.identifier === initial.id)
      if (!point) return
      const direction = swipeDirection(point.clientX - initial.x, point.clientY - initial.y, performance.now() - initial.time)
      if (direction) request({ type: 'step', direction, mode })
    }
    const cancel = () => { touch = null }
    frame.addEventListener('wheel', wheel, { passive: false })
    frame.addEventListener('touchstart', start, { passive: true })
    frame.addEventListener('touchmove', move, { passive: false })
    frame.addEventListener('touchend', end)
    frame.addEventListener('touchcancel', cancel)
    return () => {
      frame.removeEventListener('wheel', wheel)
      frame.removeEventListener('touchstart', start)
      frame.removeEventListener('touchmove', move)
      frame.removeEventListener('touchend', end)
      frame.removeEventListener('touchcancel', cancel)
    }
  }, [mode, request, paused])

  const current = getBookView(position, mode).pages
  const activeTurn = turn?.mode === mode ? turn : null
  let base = current
  let front: BookPagePlan | undefined
  let back: BookPagePlan | undefined
  if (activeTurn) {
    const from = getBookView(activeTurn.from, mode).pages
    const to = getBookView(activeTurn.to, mode).pages
    if (mode === 'spread') {
      base = activeTurn.direction === 1 ? [from[0], to[1]] : [to[0], from[1]]
      front = activeTurn.direction === 1 ? from[1] : from[0]
      back = activeTurn.direction === 1 ? to[0] : to[1]
    } else {
      base = activeTurn.direction === 1 ? to : from
      front = activeTurn.direction === 1 ? from[0] : to[0]
    }
  }

  return <div ref={frameRef} className={`book-frame reading-${mode}`} id="book-pages" tabIndex={-1} data-engine="html-sheet" data-turning={Boolean(activeTurn)} aria-busy={Boolean(activeTurn)}>
    <div ref={viewportRef} className="book-pages">
      <div className="book-surface" inert={Boolean(activeTurn)} aria-hidden={activeTurn ? true : undefined}>
        {base.map((page, index) => <BookPage key={page.id} plan={page} side={index} onSelect={onSelect} />)}
      </div>
      {/* Stationary ribbon sits over resting paper, below the separately clipped
          moving sheet. Keeping all three as siblings gives one depth order. */}
      <span className="book-ribbon" aria-hidden="true" />
      <div className="book-turn-viewport" aria-hidden="true">
      {activeTurn && front && <div ref={leafRef} className={`turn-leaf ${activeTurn.direction === 1 ? 'turn-forward' : 'turn-backward'}`} aria-hidden="true" inert>
        <div className="turn-face turn-front">
          <BookPage plan={front} side={mode === 'spread' && activeTurn.direction === 1 ? 1 : 0} onSelect={onSelect} />
          <span className="turn-shading" />
        </div>
        <div className="turn-face turn-back">
          {back ? <BookPage plan={back} side={activeTurn.direction === 1 ? 0 : 1} onSelect={onSelect} /> : <div className="paper-verso" />}
          <span className="turn-shading" />
        </div>
      </div>}
      </div>
    </div>
    <span className="book-binding" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>
  </div>
}
