// The Mercusoar lighthouse mark, same drawing as in the app. Decorative.
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 7 L3 3 L3 11 Z" fill="var(--amber)" opacity="0.55" />
      <path d="M16 7 L29 3 L29 11 Z" fill="var(--amber)" opacity="0.55" />
      <rect x="13" y="5" width="6" height="5" rx="1" fill="var(--amber)" />
      <path d="M12 10 H20 L22 28 H10 Z" fill="var(--foam)" />
      <path d="M11.4 16 H20.6 L20.9 19 H11.1 Z" fill="var(--teal)" />
      <path d="M4 29 Q8 27 12 29 T20 29 T28 29" stroke="var(--teal)" strokeWidth="2" fill="none" />
    </svg>
  );
}
