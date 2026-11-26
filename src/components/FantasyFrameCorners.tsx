export function FantasyFrameCorners({ accent = '#eab308' }: { accent?: string }) {
  return (
    <>
      <svg className="pointer-events-none absolute top-1 left-1 w-3.5 h-3.5 opacity-80" viewBox="0 0 16 16" fill="none">
        <path d="M1 12V1H12" stroke={accent} strokeWidth="1.6" />
        <circle cx="4" cy="4" r="1.2" fill={accent} />
      </svg>
      <svg className="pointer-events-none absolute top-1 right-1 w-3.5 h-3.5 opacity-80" viewBox="0 0 16 16" fill="none">
        <path d="M15 12V1H4" stroke={accent} strokeWidth="1.6" />
        <circle cx="12" cy="4" r="1.2" fill={accent} />
      </svg>
      <svg className="pointer-events-none absolute bottom-1 left-1 w-3.5 h-3.5 opacity-80" viewBox="0 0 16 16" fill="none">
        <path d="M1 4V15H12" stroke={accent} strokeWidth="1.6" />
        <circle cx="4" cy="12" r="1.2" fill={accent} />
      </svg>
      <svg className="pointer-events-none absolute bottom-1 right-1 w-3.5 h-3.5 opacity-80" viewBox="0 0 16 16" fill="none">
        <path d="M15 4V15H4" stroke={accent} strokeWidth="1.6" />
        <circle cx="12" cy="12" r="1.2" fill={accent} />
      </svg>
    </>
  );
}
