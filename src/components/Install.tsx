import { motion } from 'motion/react';
import { useLang } from '../lib/useLang';
import { SectionHead } from './Section';
import { Tilt3D } from './Tilt3D';
import './Install.css';

export function Install() {
  const { dict } = useLang();
  const ins = dict.install;

  return (
    <section className="section shell" id="install">
      <SectionHead kicker={ins.kicker} title={ins.title} lead={ins.lead} />

      <ol className="steps">
        {ins.steps.map((s, i) => (
          <li key={s.n} className="steps__cell">
            <Tilt3D maxDeg={7}>
              <div className="step">
                <motion.div
                  className="step__inner"
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1], delay: i * 0.055 }}
                >
                  <span className="step__n">{s.n}</span>
                  <h3 className="step__t">{s.t}</h3>
                  <p className="step__d">{s.d}</p>
                </motion.div>
              </div>
            </Tilt3D>
          </li>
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
        <motion.div
          className="req__copy"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.54, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="req__kicker">{req.kicker}</p>
          <h2 className="req__title">{req.title}</h2>
          <p className="req__note">{req.note}</p>
        </motion.div>

        <div className="req__table">
          <dl className="req__list">
            {req.items.map((it, i) => (
              <motion.div
                className="req__row"
                key={it.k}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1], delay: i * 0.04 }}
              >
                <dt>{it.k}</dt>
                <dd>{it.v}</dd>
              </motion.div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
