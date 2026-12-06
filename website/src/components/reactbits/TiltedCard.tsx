import { useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

interface TiltedCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  scaleOnHover?: number;
}

/**
 * React Bits TiltedCard: subtle 3D perspective tilt on pointer movement
 * with spring-damped return.
 */
export function TiltedCard({
  children,
  className = "",
  maxTilt = 6,
  scaleOnHover = 1.015
}: TiltedCardProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, scale: 1 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: -py * maxTilt * 2,
      rotateY: px * maxTilt * 2,
      scale: scaleOnHover
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, scale: 1 });
  };

  return (
    <div style={{ perspective: 1000 }} className={className}>
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={prefersReduced ? undefined : tilt}
        transition={{ type: "spring", stiffness: 260, damping: 22, mass: 0.6 }}
        style={{ transformStyle: "preserve-3d", height: "100%" }}
      >
        {children}
      </motion.div>
    </div>
  );
}
