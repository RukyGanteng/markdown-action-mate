export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="var(--primary)" />
      <path
        d="M16 44 22 20l22-4 6 22-14 10z"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {[
        [16, 44],
        [22, 20],
        [44, 16],
        [50, 38],
        [36, 48],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" fill="var(--gold)" />
      ))}
    </svg>
  );
}
