import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

/**
 * Reusable 3D spring-tilt container for glass cards.
 * Keeps `opacity: 1` permanently so `backdrop-filter` stays unbroken.
 */
export function Tilt3D({
  children,
  className,
  maxDeg = 6,
}: {
  children: ReactNode;
  className?: string;
  maxDeg?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [maxDeg, -maxDeg]), {
    stiffness: 280,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-maxDeg, maxDeg]), {
    stiffness: 280,
    damping: 24,
  });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      ref={ref}
      style={{ perspective: 900, height: '100%' }}
      className={className}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <motion.div style={{ rotateX, rotateY, transformStyle: 'preserve-3d', height: '100%' }}>
        {children}
      </motion.div>
    </div>
  );
}
