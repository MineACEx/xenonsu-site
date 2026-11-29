import { useLang } from '../lib/useLang';
import { SectionHead, Reveal } from './Section';
import './Features.css';

export function Features() {
  const { dict } = useLang();
  const f = dict.features;

  return (
    <section className="section shell" id="features">
      <SectionHead kicker={f.kicker} title={f.title} lead={f.lead} />

      {/* A bento arrangement rather than an even grid: the first card takes two
          columns on wide screens so the eye has an entry point instead of six
          identical tiles. */}
      <div className="bento">
        {f.items.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.06} className={`bento__cell bento__cell--${i === 0 ? 'wide' : 'std'}`}>
            <article
              className="fcard"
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
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/**
 * Six glyphs, drawn on a 24-unit grid with a 1.6 stroke. Icon sets are the
 * fastest way to make a site look bought-in, so these are drawn here: each one
 * states the mechanism of its card rather than illustrating a generic concept.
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
    case 1: // G2: an arc and a straight edge meeting without a kink
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 20V10a6 6 0 0 1 6-6h10" {...common} />
          <path d="M4 20h16" {...common} opacity={0.35} />
          <circle cx="4" cy="20" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 2: // radiance: light travelling under a surface
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.2" y="5" width="17.6" height="14" rx="4" {...common} opacity={0.4} />
          <path d="M6 15.4c2.6-4.6 6-6.4 12-6.4" {...common} />
          <path d="M6 18.4c3-3 6.6-4 12-4" {...common} opacity={0.5} />
        </svg>
      );
    case 3: // schemes: a disc half filled
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8.4" {...common} />
          <path d="M12 3.6a8.4 8.4 0 0 0 0 16.8V3.6Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 4: // LKM: modules plugged into a rail
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3.4 12h17.2" {...common} opacity={0.4} />
          <rect x="6" y="8.4" width="4.4" height="7.2" rx="1.6" {...common} />
          <rect x="13.6" y="8.4" width="4.4" height="7.2" rx="1.6" {...common} />
        </svg>
      );
    default: // languages: a speech mark with two weights
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4.4 6.6h15.2v8.4H10l-4 3.4v-3.4H4.4z" {...common} />
          <path d="M8.4 10.4h7.2" {...common} opacity={0.5} />
        </svg>
      );
  }
}
