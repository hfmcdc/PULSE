export function Logo({ size = 22 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2.5 font-display text-xl font-bold tracking-[0.06em]">
      <svg width={size} height={Math.round(size * 1.09)} viewBox="0 0 30 32" aria-hidden="true">
        <rect className="logo-bar" x="2" y="21" width="6" height="10" fill="#6B7586" />
        <rect className="logo-bar" style={{ animationDelay: '0.1s' }} x="12" y="1" width="6" height="30" fill="#C6FF3D" />
        <rect className="logo-bar" style={{ animationDelay: '0.2s' }} x="22" y="11" width="6" height="20" fill="#6B7586" />
      </svg>
      PULSE
    </span>
  );
}
