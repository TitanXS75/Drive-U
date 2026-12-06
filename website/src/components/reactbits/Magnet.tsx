import { useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

interface MagnetProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

/**
 * React Bits Magnet: gently pulls a control toward the cursor within its bounds.
 */
export function Magnet({
  children,
  strength = 0.22,
  className = ""
}: MagnetProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x: dx, y: dy });
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ display: "inline-block" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      animate={prefersReduced ? undefined : offset}
      transition={{ type: "spring", stiffness: 320, damping: 20, mass: 0.4 }}
    >
      {children}
    </motion.div>
  );
}
