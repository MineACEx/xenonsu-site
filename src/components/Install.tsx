import { useLang } from '../lib/useLang';
import { SectionHead, Reveal } from './Section';
import './Install.css';

export function Install() {
  const { dict } = useLang();
  const ins = dict.install;

  return (
    <section className="section shell" id="install">
      <SectionHead kicker={ins.kicker} title={ins.title} lead={ins.lead} />

      <ol className="steps">
        {ins.steps.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.07} className="steps__cell">
            <li className="step">
              <span className="step__n">{s.n}</span>
              <h3 className="step__t">{s.t}</h3>
              <p className="step__d">{s.d}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

export function Requirements() {
  const { dict } = useLang();
  const req = dict.requirements;

  return (
    <section className="section shell section--tight" id="requirements">
      <div className="req">
        <Reveal className="req__copy">
          <p className="req__kicker">{req.kicker}</p>
          <h2 className="req__title">{req.title}</h2>
          <p className="req__note">{req.note}</p>
        </Reveal>

        <Reveal delay={0.1} className="req__table">
          <dl className="req__list">
            {req.items.map(it => (
              <div className="req__row" key={it.k}>
                <dt>{it.k}</dt>
                <dd>{it.v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
