import React from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle
} from "react-native";
import { theme } from "../../theme/tokens";

export type BadgeTone =
  | "accent"
  | "secondary"
  | "warning"
  | "danger"
  | "neutral"
  | "dark";

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  style?: StyleProp<ViewStyle>;
}

const TONE_MAP: Record<BadgeTone, { bg: string; text: string }> = {
  accent: { bg: theme.colors.accentSoft, text: theme.colors.accentHover },
  secondary: { bg: theme.colors.secondarySoft, text: theme.colors.secondary },
  warning: { bg: theme.colors.warningSoft, text: theme.colors.warning },
  danger: { bg: theme.colors.dangerSoft, text: theme.colors.danger },
  neutral: { bg: theme.colors.surfaceMuted, text: theme.colors.textSecondary },
  dark: { bg: theme.colors.primary, text: theme.colors.onDark }
};

export function Badge({ label, tone = "neutral", style }: BadgeProps) {
  const palette = TONE_MAP[tone];
  return (
    <View style={[styles.pill, { backgroundColor: palette.bg }, style]}>
      <Text style={[styles.text, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    alignSelf: "flex-start"
  },
  text: {
    fontSize: 11.5,
    fontWeight: "700"
  }
});
