function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="14" y="14" width="36" height="36" fill="#0D9488" />
      <rect x="14" y="14" width="36" height="36" fill="#0D9488" transform="rotate(45 32 32)" />
      <rect x="22" y="22" width="20" height="20" fill="none" stroke="#0A5F58" strokeWidth="2" />
      <rect x="22" y="22" width="20" height="20" fill="none" stroke="#0A5F58" strokeWidth="2" transform="rotate(45 32 32)" />
      <circle cx="32" cy="32" r="5" fill="#F59E0B" />
    </svg>
  );
}

export default Logo;