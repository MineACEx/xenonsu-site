import { useLang } from '../lib/useLang';
import { SectionHead, Reveal } from './Section';
import './Invariants.css';

/**
 * The "nothing changed" section is deliberately the quietest block on the page:
 * a definition list, no cards, no icons. The argument is carried by density and
 * by the equal column widths, not by decoration.
 */
export function Invariants() {
  const { dict } = useLang();
  const inv = dict.invariant;

  return (
    <section className="section shell" id="invariants">
      <SectionHead kicker={inv.kicker} title={inv.title} lead={inv.lead} />

      <Reveal>
        <dl className="spec">
          {inv.rows.map(row => (
            <div className="spec__row" key={row.k}>
              <dt>{row.k}</dt>
              <dd>{row.v}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}
