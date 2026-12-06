import React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { theme } from "../../theme/tokens";

interface SectionCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: "default" | "muted" | "dark" | "warm";
}

export function SectionCard({
  children,
  style,
  tone = "default"
}: SectionCardProps) {
  const bg =
    tone === "dark"
      ? theme.colors.primary
      : tone === "muted"
      ? theme.colors.surfaceMuted
      : tone === "warm"
      ? theme.colors.surfaceWarm
      : theme.colors.card;

  const borderColor =
    tone === "dark" ? theme.colors.primaryMuted : theme.colors.border;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: bg, borderColor },
        tone === "default" && styles.shadowed,
        style
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    padding: theme.spacing.lg,
    gap: theme.spacing.md
  },
  shadowed: {
    boxShadow: theme.shadows.card
  }
});
