interface GainstoxMarkProps {
  className?: string;
}

/**
 * Gainstox brand mark — a bold G whose upper terminal breaks into an
 * arrowhead climbing up-right: the candlestick's upper wick turned into
 * pure momentum. Paper-cream glyph on a pine-ink tile with a bullion-gold
 * edge. Fixed colors so it reads identically in light and dark mode.
 */
export function GainstoxMark({ className = "h-8 w-8" }: GainstoxMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Gainstox"
    >
      <rect x="2" y="2" width="60" height="60" rx="15" fill="#0B1E17" />
      <rect
        x="6.5"
        y="6.5"
        width="51"
        height="51"
        rx="11.5"
        fill="none"
        stroke="#C9A24B"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      <path
        d="M38 26.6 A12 12 0 1 0 38.9 46.8"
        fill="none"
        stroke="#F5EFE0"
        strokeWidth="9"
        strokeLinecap="butt"
      />
      <polygon points="48.5,19.5 37.5,22 43,29" fill="#F5EFE0" />
    </svg>
  );
}
