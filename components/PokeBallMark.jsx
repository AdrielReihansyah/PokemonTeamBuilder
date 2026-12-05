// Tactile 3D-shaded Poké Ball mark with subtle specular highlight, zero neon or clutter.
export default function PokeBallMark({ className = "" }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="ptb-top" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff5a36" />
          <stop offset="55%" stopColor="#e3350d" />
          <stop offset="100%" stopColor="#a52208" />
        </linearGradient>
        <linearGradient id="ptb-bottom" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e7e5e4" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="15" fill="url(#ptb-bottom)" stroke="currentColor" strokeWidth="2" />
      <path d="M3 18a15 15 0 0 1 30 0Z" fill="url(#ptb-top)" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="12.5" cy="10.5" rx="4" ry="2" transform="rotate(-24 12.5 10.5)" fill="#ffffff" opacity="0.4" />
      <circle cx="18" cy="18" r="4.8" fill="#ffffff" stroke="currentColor" strokeWidth="2" />
      <circle cx="18" cy="18" r="1.8" fill="#d6d3d1" />
    </svg>
  );
}
