import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { AppIcon } from "../../components/ui/AppIcon";
import { Badge, type BadgeTone } from "../../components/ui/Badge";
import { useClientApp } from "../../context/ClientAppContext";
import { theme, typography } from "../../theme/tokens";

interface ProfilePageHeaderProps {
  title: string;
  subtitle: string;
  badgeLabel?: string;
  badgeTone?: BadgeTone;
}

export function ProfilePageHeader({
  title,
  subtitle,
  badgeLabel,
  badgeTone = "secondary"
}: ProfilePageHeaderProps) {
  const { closeProfileRoute } = useClientApp();

  return (
    <View style={styles.topBar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to Profile"
        onPress={closeProfileRoute}
        style={({ pressed }) => [
          styles.backBtn,
          pressed && { opacity: 0.75 }
        ]}
      >
        <AppIcon
          name="arrow-back"
          size={20}
          color={theme.colors.textPrimary}
        />
      </Pressable>
      <View style={styles.flex1}>
        <Text style={typography.title}>{title}</Text>
        <Text style={typography.caption} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      {badgeLabel && <Badge label={badgeLabel} tone={badgeTone} />}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.card
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center"
  },
  flex1: { flex: 1 }
});
