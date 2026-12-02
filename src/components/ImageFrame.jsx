export default function ImageFrame({ src, alt, label, className = "" }) {
  const frameClass = `w-full aspect-video rounded-lg border border-[var(--color-line)] ${className}`;

  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className={`${frameClass} object-contain bg-white p-3`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={label}
      className={`${frameClass} flex flex-col items-center justify-center gap-2 bg-white/70 text-[var(--color-muted)]`}
    >
      <svg
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </svg>
      <span className="font-[var(--font-mono)] text-[10px] uppercase tracking-wide">
        {label}
      </span>
    </div>
  );
}
