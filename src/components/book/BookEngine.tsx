import { useCallback, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import type { Ref } from 'react'
import type { BookPagePlan, BookSection, PageId } from '../../data/bookLayout'
import { phonePages, spreads } from '../../data/bookLayout'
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
type Turn = { from: PageId; to: PageId; stops: PageId[]; distance: number; mode: ReadingMode; direction: Direction; restoreFocus: boolean }

// One sheet per crossed spread/page, bounded for future large reading plans.
// Long phone jumps sample intervening pages while preserving both endpoints.
function turnStops(from: PageId, to: PageId, mode: ReadingMode) {
  const start = getBookView(from, mode).index, end = getBookView(to, mode).index
  const distance = Math.abs(end - start), count = Math.min(distance, 5)
  const stops = Array.from({ length: count + 1 }, (_, index) => {
    if (index === 0) return from
    if (index === count) return to
    const at = Math.round(start + (end - start) * index / count)
    return mode === 'spread' ? spreads[at].pages[0].pageIds[0] : phonePages[at].pageIds[0]
  })
  return { stops, distance }
}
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
    setTurn({ from: position, to, ...turnStops(position, to, mode), mode, direction: toIndex > fromIndex ? 1 : -1, restoreFocus: Boolean(frameRef.current?.contains(document.activeElement)) })
  }, [position, mode, onConfirm, onBusyChange, paused])
  useImperativeHandle(ref, () => ({ request, cancelPendingTurn: cancelTurn }), [request, cancelTurn])

  useLayoutEffect(() => {
    if (!turn) return
    const leaves = Array.from(viewportRef.current!.querySelectorAll<HTMLElement>('.turn-leaf'))
    // A reading-mode change can remove sheets before the resize observer
    // cancels the pending turn. There is nothing left to animate in that gap.
    if (!leaves.length) return
    const forward = turn.direction === 1
    const single = turn.mode === 'single'
    const start = single && !forward ? -180 : 0
    const end = single ? (forward ? -180 : 0) : (forward ? -180 : 180)
    const angle = (value: number) => `rotateY(${value}deg)`
    const duration = leaves.length === 1 ? 720 : 620
    const motions: Animation[] = [], shading: Animation[] = []
    leaves.forEach((leaf, index) => {
      const timing = { duration, delay: index * 120, fill: 'both' as const }
      // The next sheet starts underneath, then lands above earlier sheets on
      // the other side. Swap depth while edge-on, avoiding paper intersections.
      const before = leaves.length - index, after = leaves.length + index + 1
      motions.push(leaf.animate([
        { transform: angle(start), zIndex: before },
        { transform: angle(start + (end - start) * .499), zIndex: before, offset: .499 },
        { transform: angle(start + (end - start) * .501), zIndex: after, offset: .501 },
        { transform: angle(end), zIndex: after },
      ], { ...timing, easing: 'cubic-bezier(.42, 0, .25, 1)' }))
      shading.push(...Array.from(leaf.querySelectorAll('.turn-shading')).map((element) => element.animate(
        [{ opacity: 0 }, { opacity: .22, offset: .5 }, { opacity: 0 }],
        { ...timing, easing: 'ease-in-out' },
      )))
    })
    animations.current = [...motions, ...shading]
    const confirm = () => {
      if (!busy.current) return
      onConfirm(turn.to)
      busy.current = false
      onBusyChange(false)
      setTurn(null)
      if (turn.restoreFocus) frameRef.current?.focus({ preventScroll: true })
    }
    const last = motions.at(-1)!
    last.addEventListener('finish', confirm, { once: true })
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const reduce = () => { if (media.matches) confirm() }
    media.addEventListener('change', reduce)
    return () => {
      last.removeEventListener('finish', confirm)
      media.removeEventListener('change', reduce)
      for (const item of [...motions, ...shading]) item.cancel()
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
  if (activeTurn) {
    const from = getBookView(activeTurn.from, mode).pages
    const to = getBookView(activeTurn.to, mode).pages
    if (mode === 'spread') {
      base = activeTurn.direction === 1 ? [from[0], to[1]] : [to[0], from[1]]
    } else {
      base = activeTurn.direction === 1 ? to : from
    }
  }
  const sheets = activeTurn?.stops.slice(1).map((stop, index) => {
    const from = getBookView(activeTurn.stops[index], mode).pages
    const to = getBookView(stop, mode).pages
    const forward = activeTurn.direction === 1
    const front: BookPagePlan = mode === 'spread' ? from[forward ? 1 : 0] : (forward ? from[0] : to[0])
    const back = mode === 'spread' ? to[forward ? 0 : 1] : undefined
    return { front, back, from: activeTurn.stops[index], to: stop }
  }) ?? []

  return <div ref={frameRef} className={`book-frame reading-${mode}`} id="book-pages" tabIndex={-1} data-engine="html-sheet" data-turning={Boolean(activeTurn)} data-turn-distance={activeTurn?.distance} aria-busy={Boolean(activeTurn)}>
    <div ref={viewportRef} className="book-pages">
      <div className="book-surface" inert={Boolean(activeTurn)} aria-hidden={activeTurn ? true : undefined}>
        {base.map((page, index) => <BookPage key={page.id} plan={page} side={index} onSelect={onSelect} />)}
      </div>
      {/* Stationary ribbon sits over resting paper, below the separately clipped
          moving sheet. Keeping all three as siblings gives one depth order. */}
      <span className="book-ribbon" aria-hidden="true" />
      <div className="book-turn-viewport" aria-hidden="true">
      {activeTurn && sheets.map(({ front, back, from, to }, index) => <div key={`${from}:${to}`} className={`turn-leaf ${activeTurn.direction === 1 ? 'turn-forward' : 'turn-backward'}`} style={{ zIndex: sheets.length - index }} data-turn-from={from} data-turn-to={to} aria-hidden="true" inert>
        <div className="turn-face turn-front">
          <BookPage plan={front} side={mode === 'spread' && activeTurn.direction === 1 ? 1 : 0} onSelect={onSelect} />
          <span className="turn-shading" />
        </div>
        <div className="turn-face turn-back">
          {back ? <BookPage plan={back} side={activeTurn.direction === 1 ? 0 : 1} onSelect={onSelect} /> : <div className="paper-verso" />}
          <span className="turn-shading" />
        </div>
      </div>)}
      </div>
    </div>
    <span className="book-binding" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>
  </div>
}
