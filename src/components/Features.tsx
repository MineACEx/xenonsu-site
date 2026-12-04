import { useLang } from '../lib/useLang';
import { SectionHead, Reveal } from './Section';
import './Features.css';

const STEALTH_TAGS = ['-ENOENT', 'prop_area', 'EROFS', 'AF_UNIX', 'uname -r'];

export function Features() {
  const { dict } = useLang();
  const f = dict.features;

  return (
    <section className="section shell" id="features">
      <SectionHead kicker={f.kicker} title={f.title} lead={f.lead} />

      {/* Balanced 3-column Bento grid: Stealth v2 (index 1) spans 2 columns so
          row 1 is [1 col + 2 cols] and rows 2–3 are [1 + 1 + 1], leaving zero
          orphan tiles while spotlighting v1.2.0's flagship kernel engine. */}
      <div className="bento">
        {f.items.map((item, i) => {
          const isWide = i === 1;
          return (
            <Reveal
              key={item.title}
              delay={i * 0.05}
              className={`bento__cell bento__cell--${isWide ? 'wide' : 'std'}`}
            >
              <article
                className={`fcard${isWide ? ' fcard--featured' : ''}`}
                onPointerMove={e => {
                  const el = e.currentTarget;
                  const r = el.getBoundingClientRect();
                  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
                  el.style.setProperty('--my', `${e.clientY - r.top}px`);
                }}
                onPointerLeave={e => e.currentTarget.style.removeProperty('--glow')}
              >
                <div className="fcard__glyph" data-i={i}>
                  <Glyph index={i} />
                </div>
                <h3 className="fcard__title">{item.title}</h3>
                <p className="fcard__body">{item.body}</p>
                {isWide && (
                  <div className="fcard__tags" aria-hidden="true">
                    {STEALTH_TAGS.map(t => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                )}
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Eight glyphs, drawn on a 24-unit grid with a 1.6 stroke. Icon sets are the
 * fastest way to make a site look bought-in, so these are drawn here: each one
 * states the mechanism of its card rather than illustrating a generic concept.
 *
 * The order matches the dictionary, so a card and its glyph move together when the
 * copy is rewritten.
 */
function Glyph({ index }: { index: number }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (index) {
    case 0: // kernel: a stack of layers with the bottom one solid
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3 3.4 7.6 12 12.2l8.6-4.6L12 3Z" {...common} />
          <path d="M3.4 12 12 16.6 20.6 12" {...common} />
          <path d="M3.4 16.4 12 21l8.6-4.6" {...common} opacity={0.45} />
        </svg>
      );
    case 1: // stealth: an eye with the pupil struck through
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2.6 12s3.6-6.2 9.4-6.2S21.4 12 21.4 12s-3.6 6.2-9.4 6.2S2.6 12 2.6 12Z" {...common} />
          <circle cx="12" cy="12" r="2.6" {...common} />
          <path d="M4.4 19.6 19.6 4.4" {...common} />
        </svg>
      );
    case 2: // G2: an arc and a straight edge meeting without a kink
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 20V10a6 6 0 0 1 6-6h10" {...common} />
          <path d="M4 20h16" {...common} opacity={0.35} />
          <circle cx="4" cy="20" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 3: // workshop: four tiles, one displaced from the grid
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.4" y="3.4" width="7" height="7" rx="2" {...common} opacity={0.45} />
          <rect x="13.6" y="3.4" width="7" height="7" rx="2" {...common} opacity={0.45} />
          <rect x="3.4" y="13.6" width="7" height="7" rx="2" {...common} opacity={0.45} />
          <rect x="13" y="13" width="8" height="8" rx="2.4" {...common} />
        </svg>
      );
    case 4: // radiance: light travelling under a surface
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.2" y="5" width="17.6" height="14" rx="4" {...common} opacity={0.4} />
          <path d="M6 15.4c2.6-4.6 6-6.4 12-6.4" {...common} />
          <path d="M6 18.4c3-3 6.6-4 12-4" {...common} opacity={0.5} />
        </svg>
      );
    case 5: // schemes: a disc half filled
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8.4" {...common} />
          <path d="M12 3.6a8.4 8.4 0 0 0 0 16.8V3.6Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 6: // LKM: modules plugged into a rail
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3.4 12h17.2" {...common} opacity={0.4} />
          <rect x="6" y="8.4" width="4.4" height="7.2" rx="1.6" {...common} />
          <rect x="13.6" y="8.4" width="4.4" height="7.2" rx="1.6" {...common} />
        </svg>
      );
    default: // AI lab: a spark with an orbit
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3.4 13.7 9l5.6 1.7-5.6 1.7L12 18l-1.7-5.6L4.7 10.7 10.3 9 12 3.4Z" {...common} />
          <circle cx="18.6" cy="18.4" r="1.6" fill="currentColor" stroke="none" opacity={0.55} />
        </svg>
      );
  }
}
