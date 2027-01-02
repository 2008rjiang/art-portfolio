export type Direction = -1 | 1

type WheelInput = {
  deltaX: number
  deltaY: number
  deltaMode: number
  ctrlKey: boolean
  metaKey: boolean
}

// One burst owns one turn. Silence, not animation completion, re-arms it.
export class WheelTurnGate {
  private lastTime = -Infinity
  private axis: 'x' | 'y' | null = null
  private totalX = 0
  private totalY = 0
  private spent = false

  block(now: number) {
    this.lastTime = now
    this.spent = true
  }

  consume(input: WheelInput, now: number, busy: boolean, pageHeight: number) {
    if (now - this.lastTime > 260) {
      this.axis = null
      this.totalX = 0
      this.totalY = 0
      this.spent = false
    }
    this.lastTime = now
    if (input.ctrlKey || input.metaKey) {
      this.spent = true
      return { capture: false }
    }
    const unit = input.deltaMode === 1 ? 16 : input.deltaMode === 2 ? pageHeight : 1
    this.totalX += input.deltaX * unit
    this.totalY += input.deltaY * unit
    if (!this.axis && Math.abs(this.totalX) + Math.abs(this.totalY) >= 10) {
      this.axis = Math.abs(this.totalX) > Math.abs(this.totalY) * 1.4 ? 'x' : 'y'
    }
    if (busy) this.spent = true
    if (this.axis !== 'x') return { capture: false }
    if (this.spent || Math.abs(this.totalX) < 48) return { capture: true }
    this.spent = true
    return { capture: true, direction: (this.totalX > 0 ? 1 : -1) as Direction }
  }
}

export function swipeDirection(dx: number, dy: number, duration: number): Direction | null {
  if (duration > 700 || Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.4) return null
  return dx < 0 ? 1 : -1
}
