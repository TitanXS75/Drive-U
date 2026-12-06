import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

interface AnimatedContentProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
}

/**
 * React Bits AnimatedContent: smooth viewport-triggered entrance.
 */
export function AnimatedContent({
  children,
  className = "",
  delay = 0,
  distance = 22
}: AnimatedContentProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.16, 1, 0.3, 1]
      }}
    >
      {children}
    </motion.div>
  );
}
