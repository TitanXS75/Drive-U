import type { TextStyle } from "react-native";

export const theme = {
  colors: {
    primary: "#10261F",
    primaryMuted: "#1A3A2F",
    accent: "#117A53",
    accentHover: "#0C5E40",
    secondary: "#1D4ED8",
    background: "#FBF9F5",
    card: "#FFFFFF",
    border: "#D9E2DC",
    borderStrong: "#C3D1C8",
    textPrimary: "#10261F",
    textSecondary: "#4A5E56",
    textMuted: "#6F837B",
    warning: "#B45309",
    danger: "#B91C1C",
    success: "#117A53",
    surfaceMuted: "#F2F6F3",
    surfaceWarm: "#F6F1E7",
    accentSoft: "#DDF3E8",
    secondarySoft: "#DBEAFE",
    dangerSoft: "#FEE2E2",
    warningSoft: "#FEF3C7",
    onDark: "#FFFFFF",
    onDarkMuted: "#9FB3AA"
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32
  },
  radius: {
    sm: 10,
    md: 12,
    lg: 16,
    xl: 20,
    pill: 999
  },
  shadows: {
    card: "0 1px 3px rgba(16, 38, 31, 0.06)",
    raised: "0 6px 16px rgba(16, 38, 31, 0.10)",
    overlay: "0 12px 28px rgba(16, 38, 31, 0.18)"
  },
  motion: {
    fast: 150,
    base: 240,
    slow: 380
  }
} as const;

export const typography = {
  largeTitle: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700",
    letterSpacing: -0.4,
    color: theme.colors.textPrimary
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "700",
    letterSpacing: -0.25,
    color: theme.colors.textPrimary
  },
  sectionTitle: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "700",
    color: theme.colors.textPrimary
  },
  headline: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600",
    color: theme.colors.textPrimary
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400",
    color: theme.colors.textSecondary
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
    color: theme.colors.textPrimary
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500",
    color: theme.colors.textSecondary
  },
  monoStat: {
    fontSize: 22,
    lineHeight: 26,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
    color: theme.colors.textPrimary
  }
} as const satisfies Record<string, TextStyle>;
