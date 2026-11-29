import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import './Section.css';

/**
 * A section reveals when it enters, once.
 *
 * `once: true` matters: a reveal that replays on every pass turns a long page
 * into a leaflet being flipped. `amount: 0.25` means it commits when a quarter
 * of the block is on screen, which is early enough that the reader never
 * catches it mid-fade.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25, margin: '0px 0px -80px' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHead({
  kicker,
  title,
  lead,
  align = 'left',
}: {
  kicker?: string;
  title: string;
  lead?: string;
  align?: 'left' | 'center';
}) {
  return (
    <Reveal className={`sechead sechead--${align}`}>
      {kicker && <p className="sechead__kicker">{kicker}</p>}
      <h2 className="sechead__title">{title}</h2>
      {lead && <p className="sechead__lead">{lead}</p>}
    </Reveal>
  );
}
