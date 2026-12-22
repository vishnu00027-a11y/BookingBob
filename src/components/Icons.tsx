type P = { size?: number; className?: string }
const base = (size = 22) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
})

export const IconSearch = ({ size, className }: P) => (
  <svg {...base(size)} className={className} aria-hidden>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5 21 21" />
  </svg>
)
export const IconArrow = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

export const IconCheck = ({ size, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={3}>
    <path d="m5 12 5 5 9-10" />
  </svg>
)
export const IconMail = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="m4 7 8 6 8-6" />
  </svg>
)

/** BookingBob mark: a little hard hat */
export const HardHat = ({ size = 40, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
    <path d="M10 42a22 22 0 0 1 44 0z" fill="#FF7A2F" />
    <path d="M14 38a18 18 0 0 1 12-16" stroke="#FFE38A" strokeWidth="3" fill="none" strokeLinecap="round" />
    <rect x="5" y="40" width="54" height="8" rx="4" fill="#F5A400" />
    <rect x="28.5" y="19" width="7" height="22" rx="3.5" fill="#F5A400" />
  </svg>
)
