export function Avatar({
  avatarUrl,
  initials,
  accent,
  alt,
  className = "h-8 w-8 text-[10px]",
}: {
  avatarUrl?: string;
  initials: string;
  accent: string;
  alt: string;
  className?: string;
}) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={alt}
        className={`shrink-0 rounded-full object-cover ring-1 ring-black/5 ${className}`}
      />
    );
  }

  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${accent} ${className}`}
      aria-label={alt}
    >
      {initials}
    </span>
  );
}
