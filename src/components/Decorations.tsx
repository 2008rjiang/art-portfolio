export function BotanicalDoodle({ className = '' }: { className?: string }) {
  return <svg className={`botanical-doodle ${className}`} viewBox="0 0 130 300" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1.3">
      <path d="M36 291Q82 180 64 28M63 241 99 190M62 202 25 153M67 158 107 113M66 114 34 76M65 75 85 35" />
      <path d="M70 228Q116 219 111 178Q82 183 70 228ZM58 193Q15 180 14 142Q46 143 58 193ZM69 156Q109 149 118 106Q81 112 69 156ZM65 115Q23 106 26 67Q54 70 65 115ZM65 78Q58 35 74 13Q91 38 65 78Z" fill="currentColor" fillOpacity=".12" />
      <path d="m78 212 24-24m-58-16-21-23m64-6 21-27M52 98 33 76m34-33 5-22" strokeOpacity=".45" />
    </g>
  </svg>
}

export function CatDoodle() {
  return <svg className="cat-doodle" viewBox="0 0 150 80" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M55 60Q52 30 87 24Q123 17 129 48Q134 65 112 65H50Q34 66 27 55L20 39 35 43 46 31 51 50M50 63Q70 73 84 59Q94 49 110 57Q120 65 109 66" />
      <path d="m27 53 6 3 5-5m-8-4-5-1m13-1 5-3m-8 16 3 2 4-3M23 54l-8 2m9 1-7 4m27-9 9-2m-8 5h9M61 22l-2-7m9 4 4-8m7 8 6-5" />
    </g>
  </svg>
}

export function PencilDoodle() {
  return <svg className="pencil-doodle" viewBox="0 0 120 40" fill="none" aria-hidden="true">
    <path d="m11 29 13-13 77-9 2 12-79 9-13 1Zm13-13 1 12m5-13 1 12m64-19 2 12M11 29l7-7 2 6m9-6 67-8" stroke="currentColor" strokeWidth="1.2" />
  </svg>
}
