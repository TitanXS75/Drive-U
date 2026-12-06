import { motion, useReducedMotion } from "motion/react";
import type { ElementType } from "react";

interface SplitTextProps {
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  stagger?: number;
}

/**
 * React Bits-style word-by-word kinetic text reveal with blur & vertical settle.
 * Respects prefers-reduced-motion.
 */
export function SplitText({
  text,
  as: Component = "h1",
  className = "",
  delay = 0.05,
  stagger = 0.055
}: SplitTextProps) {
  const prefersReduced = useReducedMotion();
  const words = text.split(" ");

  if (prefersReduced) {
    return <Component className={className}>{text}</Component>;
  }

  return (
    <Component className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          style={{ display: "inline-block", whiteSpace: "pre" }}
          initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            duration: 0.55,
            delay: delay + idx * stagger,
            ease: [0.16, 1, 0.3, 1]
          }}
        >
          {word}
          {idx < words.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </Component>
  );
}
