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

export const IconBrowser = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="M3 9h18M7 6.5h.01M10 6.5h.01" />
    <path d="M7 13h6M7 16h4" />
  </svg>
)
export const IconCalendar = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M8 3v4M16 3v4M3 10h18" />
    <path d="m9 15 2 2 4-4" />
  </svg>
)
export const IconBot = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <rect x="4" y="8" width="16" height="12" rx="4" />
    <path d="M12 8V4M12 4h.01M9 14h.01M15 14h.01M2 13v2M22 13v2" />
  </svg>
)
export const IconBolt = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
  </svg>
)
export const IconTools = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" />
  </svg>
)
export const IconPlay = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M7 4v16l13-8z" />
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
export const IconScissors = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <circle cx="6" cy="6" r="3" />
    <circle cx="6" cy="18" r="3" />
    <path d="M8.1 8.1 20 20M8.1 15.9 20 4M14.5 14.5 12 12" />
  </svg>
)
export const IconSparkle = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z" />
    <path d="M19 15.5c.25 1.5 1 2.25 2.5 2.5-1.5.25-2.25 1-2.5 2.5-.25-1.5-1-2.25-2.5-2.5 1.5-.25 2.25-1 2.5-2.5z" />
  </svg>
)
export const IconTooth = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M12 5.5C10.5 4 8.8 3.4 7 3.6 4.4 3.9 3 6 3.3 9c.3 2.6 1.6 4.2 2.2 6.6.6 2.4.8 5.4 2.6 5.4 1.6 0 1.6-2.6 2.1-4.4.3-1.1.9-1.7 1.8-1.7s1.5.6 1.8 1.7c.5 1.8.5 4.4 2.1 4.4 1.8 0 2-3 2.6-5.4.6-2.4 1.9-4 2.2-6.6.3-3-1.1-5.1-3.7-5.4-1.8-.2-3.5.4-5 1.9z" />
  </svg>
)
export const IconHouse = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M3 11 12 4l9 7" />
    <path d="M5 9.5V20h14V9.5" />
    <path d="M10 20v-5h4v5" />
  </svg>
)
export const IconPlus = ({ size, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={2.5}>
    <path d="M12 5v14M5 12h14" />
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
    <circle cx="32" cy="32" r="0" />
  </svg>
)
