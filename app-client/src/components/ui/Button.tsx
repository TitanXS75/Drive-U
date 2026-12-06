import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle
} from "react-native";
import { theme } from "../../theme/tokens";
import { AppIcon, type AppIconName } from "./AppIcon";

type ButtonVariant =
  | "primary"
  | "accent"
  | "secondary"
  | "outline"
  | "danger"
  | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: AppIconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

const VARIANT_STYLES: Record<
  ButtonVariant,
  { bg: string; text: string; border?: string }
> = {
  primary: { bg: theme.colors.primary, text: theme.colors.onDark },
  accent: { bg: theme.colors.accent, text: theme.colors.onDark },
  secondary: { bg: theme.colors.secondary, text: theme.colors.onDark },
  outline: {
    bg: theme.colors.card,
    text: theme.colors.textPrimary,
    border: theme.colors.borderStrong
  },
  danger: { bg: theme.colors.danger, text: theme.colors.onDark },
  ghost: { bg: "transparent", text: theme.colors.secondary }
};

const SIZE_STYLES: Record<
  ButtonSize,
  { pv: number; ph: number; font: number; minH: number }
> = {
  sm: { pv: 8, ph: 12, font: 13, minH: 36 },
  md: { pv: 12, ph: 16, font: 14.5, minH: 46 },
  lg: { pv: 14, ph: 20, font: 15.5, minH: 50 }
};

export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  loading = false,
  disabled = false,
  style
}: ButtonProps) {
  const v = VARIANT_STYLES[variant];
  const s = SIZE_STYLES[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: v.bg,
          borderColor: v.border ?? "transparent",
          borderWidth: v.border ? 1 : 0,
          paddingVertical: s.pv,
          paddingHorizontal: s.ph,
          minHeight: s.minH,
          opacity: isDisabled ? 0.5 : pressed ? 0.82 : 1
        },
        style
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.text} size="small" />
      ) : (
        <View style={styles.inner}>
          {icon && <AppIcon name={icon} size={s.font + 2} color={v.text} />}
          <Text style={[styles.label, { color: v.text, fontSize: s.font }]}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.radius.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center"
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8
  },
  label: {
    fontWeight: "700"
  }
});
