import { motion } from 'motion/react';
import { useLang } from '../lib/useLang';
import { SectionHead } from './Section';
import './Invariants.css';

export function Invariants() {
  const { dict } = useLang();
  const inv = dict.invariant;

  return (
    <section className="section shell" id="invariants">
      <SectionHead kicker={inv.kicker} title={inv.title} lead={inv.lead} />

      <dl className="spec">
        {inv.rows.map((row, i) => (
          <motion.div
            className="spec__row"
            key={row.k}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1], delay: i * 0.035 }}
          >
            <dt>{row.k}</dt>
            <dd>{row.v}</dd>
          </motion.div>
        ))}
      </dl>
    </section>
  );
}
