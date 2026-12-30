import { useContext } from 'react'
import { AboutActions } from './AboutActions'
import { CatDoodle } from './Decorations'

export function AboutCard() {
  const open = useContext(AboutActions)
  return <div className="about-pocket" data-no-navigation>
    <span className="pocket-back" aria-hidden="true" />
    <button type="button" className="about-card paper-note" aria-haspopup="dialog" onClick={(event) => open?.(event.currentTarget)}>
      <span className="about-index-tab" aria-hidden="true">ABOUT</span>
      <strong>About Rachel <span aria-hidden="true">↗</span></strong>
      <span>Bio, fun facts & contact</span>
    </button>
    <svg className="bio-pocket-front" viewBox="0 0 400 125" preserveAspectRatio="none" aria-hidden="true"><path d="M1 10 Q1 1 15 2 L141 9 Q151 10 158 20 Q163 28 178 28 H222 Q237 28 242 20 Q249 10 259 9 L385 2 Q399 1 399 10 V114 Q399 124 389 124 H11 Q1 124 1 114 Z" /></svg>
    <CatDoodle />
  </div>
}
