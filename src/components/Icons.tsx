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

export const IconPhone = ({ size, className }: P) => (
  <svg {...base(size)} className={className} fill="currentColor" stroke="none">
    <path d="M7.1 3.2 9 3.9c.5.2.8.7.8 1.2l.1 2.9c0 .5-.2.9-.6 1.2l-1.3.9a12 12 0 0 0 5.9 5.9l.9-1.3c.3-.4.7-.6 1.2-.6l2.9.1c.5 0 1 .3 1.2.8l.7 1.9c.2.6 0 1.3-.5 1.7l-1.2.9c-.8.6-1.8.9-2.8.7C9.7 19.1 4.9 14.3 3.8 7.7c-.2-1 .1-2 .7-2.8l.9-1.2c.4-.5 1.1-.7 1.7-.5z" />
  </svg>
)

export const IconInstagram = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2" />
    <circle cx="12" cy="12" r="4.1" />
    <circle cx="17.1" cy="6.9" r="1.25" fill="currentColor" stroke="none" />
  </svg>
)

export const IconFacebook = ({ size, className }: P) => (
  <svg {...base(size)} className={className} fill="currentColor" stroke="none">
    <path d="M14.1 22v-8.7h2.9l.5-3.6h-3.4V7.5c0-1 .4-1.8 1.9-1.8h1.7V2.5c-.5-.1-1.5-.2-2.6-.2-2.9 0-4.7 1.7-4.7 4.8v2.6H7.2v3.6h3.2V22z" />
  </svg>
)

export const IconPause = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M8.5 5.5v13M15.5 5.5v13" />
  </svg>
)
export const IconPlay = ({ size, className }: P) => (
  <svg {...base(size)} className={className} fill="currentColor">
    <path d="M8 5.5v13l10.5-6.5z" />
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
