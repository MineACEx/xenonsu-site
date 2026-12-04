import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import './Section.css';

/**
 * Glass-safe section wrapper (never sets opacity < 1 or transform on glass ancestors).
 */
export function Reveal({
  children,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return <div className={className ? `reveal ${className}` : 'reveal'}>{children}</div>;
}

/** Section header animates its pure typography cleanly on scroll without affecting glass cards. */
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
    <motion.div
      className={`sechead sechead--${align}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
    >
      {kicker && <p className="sechead__kicker">{kicker}</p>}
      <h2 className="sechead__title">{title}</h2>
      {lead && <p className="sechead__lead">{lead}</p>}
    </motion.div>
  );
}
