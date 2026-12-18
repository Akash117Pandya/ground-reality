import { Radar } from 'lucide-react'

export default function TricolourBanner() {
  return (
    <section
      aria-label="Ground Reality identity banner"
      className="relative w-full overflow-hidden rounded-none bg-gradient-to-r from-[#142238] via-[#1E314B] to-[#006F73] text-white"
      style={{ minHeight: '150px' }}
    >
      <svg
        className="pointer-events-none absolute inset-y-0 right-0 h-full w-[72%] opacity-95 sm:w-[62%]"
        viewBox="0 0 760 220"
        preserveAspectRatio="xMaxYMid slice"
        aria-hidden
      >
        <defs>
          <linearGradient id="tricolour-ribbon" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FF9933" />
            <stop offset="50%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#138808" />
          </linearGradient>
          <linearGradient id="teal-fade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1E314B" stopOpacity="0" />
            <stop offset="100%" stopColor="#006F73" stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {/* Soft teal wash on the right */}
        <rect x="0" y="0" width="760" height="220" fill="url(#teal-fade)" />

        {/* Flowing national-colour ribbon */}
        <path
          d="M-20 135 C 110 75, 250 165, 410 105 S 610 65, 780 135"
          fill="none"
          stroke="url(#tricolour-ribbon)"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.95"
        />
        <path
          d="M-20 160 C 130 100, 270 190, 430 130 S 630 90, 790 160"
          fill="none"
          stroke="url(#tricolour-ribbon)"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.4"
        />

        {/* India Gate-inspired silhouette */}
        <g transform="translate(450 38)" fill="#0B1A2E" opacity="0.6">
          <rect x="0" y="74" width="160" height="96" />
          <rect x="12" y="42" width="136" height="38" />
          <rect x="60" y="0" width="42" height="48" />
          <path d="M 0 74 Q 80 28 160 74 Z" />
          <rect x="66" y="20" width="28" height="24" fill="#142238" />
        </g>

        {/* Civic buildings */}
        <g transform="translate(560 100)" fill="#0B1A2E" opacity="0.45">
          <rect x="0" y="0" width="20" height="70" />
          <rect x="26" y="14" width="18" height="56" />
          <rect x="50" y="24" width="16" height="46" />
          <rect x="72" y="8" width="22" height="62" />
        </g>

        {/* Trees */}
        <g transform="translate(420 150)" fill="#0B1A2E" opacity="0.5">
          <circle cx="0" cy="0" r="14" />
          <rect x="-2" y="0" width="4" height="24" />
          <circle cx="46" cy="-6" r="11" />
          <rect x="44" y="-6" width="4" height="20" />
          <circle cx="88" cy="-2" r="13" />
          <rect x="86" y="-2" width="4" height="22" />
        </g>

        {/* Subtle stars */}
        <g fill="#FFFFFF" opacity="0.18">
          <circle cx="120" cy="40" r="1.5" />
          <circle cx="210" cy="28" r="1" />
          <circle cx="300" cy="52" r="1.2" />
          <circle cx="390" cy="36" r="1" />
        </g>
      </svg>

      <div className="relative flex h-full min-h-[150px] items-center gap-4 px-5 py-4 sm:px-8 sm:py-6">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#142238] ring-1 ring-inset ring-white/15 sm:h-14 sm:w-14">
          <Radar size={28} color="#0F766E" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-2xs font-medium uppercase tracking-[0.12em] text-white/70">Citizen Portal</p>
          <h2 className="truncate text-xl font-bold leading-6 text-white sm:text-2xl md:text-3xl">
            Ground Reality
          </h2>
          <p className="mt-1 truncate text-[11px] font-medium uppercase tracking-[0.1em] text-white/80">
            See what's happening in your neighbourhood.
          </p>
        </div>
      </div>
    </section>
  )
}