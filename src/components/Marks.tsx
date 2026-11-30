/**
 * The mark, in two forms.
 *
 * The app icon is a stroke square with two filled squares offset inside it —
 * three overlapping planes. At 20 px that detail turns to mud, so the small form
 * drops the outer square and keeps the two filled panes only.
 *
 * The gradient stops read CSS custom properties instead of literal colours, so
 * the mark follows the theme — spectrum on light, warm sun on dark — with the
 * same two values the app icons use (ic_launcher_bg_xenon / _warm). An SVG
 * `stop-color` cannot be themed by a class, so the variables are the only way to
 * change it without re-rendering a second copy of the component.
 */

export function Logo({ size = 28, mono = false }: { size?: number; mono?: boolean }) {
  const grad = mono ? 'currentColor' : 'url(#xenon-logo-g)';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 1024 1024"
      aria-hidden="true"
      focusable="false"
      style={{ overflow: 'visible' }}
    >
      {!mono && (
        <defs>
          <linearGradient id="xenon-logo-g" gradientUnits="userSpaceOnUse" x1="250" y1="250" x2="550" y2="550">
            <stop offset="0" stopColor="var(--logo-a, #4FC3F7)" />
            <stop offset="1" stopColor="var(--logo-b, #5B6EF5)" />
          </linearGradient>
        </defs>
      )}
      <g transform="translate(-798.72,-798.72) scale(3.2768)">
        <rect x="259" y="259" width="282" height="282" fill="none" stroke={grad} strokeWidth="18" />
        <rect x="257" y="257" width="150" height="150" fill={grad} />
        <rect x="393" y="393" width="150" height="150" fill={grad} />
      </g>
    </svg>
  );
}

export function LogoGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 300 300" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="xenon-glyph-g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="300" y2="300">
          <stop offset="0" stopColor="var(--logo-a, #4FC3F7)" />
          <stop offset="1" stopColor="var(--logo-b, #5B6EF5)" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="160" height="160" rx="34" fill="url(#xenon-glyph-g)" />
      <rect x="140" y="140" width="160" height="160" rx="34" fill="url(#xenon-glyph-g)" opacity="0.72" />
    </svg>
  );
}
