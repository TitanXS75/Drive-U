import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

interface TactileButtonProps {
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "dark";
  children: ReactNode;
  className?: string;
}

/**
 * Uiverse-inspired tactile CTA button with dual-arrow slide-in & sheen sweep.
 */
export function TactileButton({
  href,
  onClick,
  variant = "primary",
  children,
  className = ""
}: TactileButtonProps) {
  const content = (
    <>
      <span className="ui-btn-label">{children}</span>
      <span className="ui-btn-icon-box" aria-hidden="true">
        <ArrowRight className="ui-btn-arrow ui-btn-arrow--out" size={16} strokeWidth={2.2} />
        <ArrowRight className="ui-btn-arrow ui-btn-arrow--in" size={16} strokeWidth={2.2} />
      </span>
    </>
  );

  const classes = `ui-tactile-btn ui-tactile-btn--${variant} ${className}`.trim();

  if (href) {
    return (
      <a href={href} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      {content}
    </button>
  );
}

/**
 * Uiverse-inspired concentric radar pulse status badge.
 */
export function LivePulseBadge({
  label,
  tone = "emerald"
}: {
  label: string;
  tone?: "emerald" | "amber";
}) {
  return (
    <span className={`ui-pulse-badge ui-pulse-badge--${tone}`}>
      <span className="ui-pulse-dot" aria-hidden="true">
        <span className="ui-pulse-ring" />
      </span>
      <span>{label}</span>
    </span>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

/**
 * Uiverse-inspired segmented pill switch with spring-animated active thumb.
 */
export function SegmentedPillSwitch<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  layoutId,
  dark = false
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (val: T) => void;
  ariaLabel: string;
  layoutId: string;
  dark?: boolean;
}) {
  return (
    <div
      className={`ui-segmented ${dark ? "ui-segmented--dark" : ""}`}
      role="tablist"
      aria-label={ariaLabel}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`ui-segmented-btn ${active ? "is-active" : ""}`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="ui-segmented-thumb"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
            <span className="ui-segmented-content">
              {opt.icon}
              <span>{opt.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
