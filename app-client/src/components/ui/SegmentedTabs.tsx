import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme/tokens";
import { AppIcon, type AppIconName } from "./AppIcon";

export interface SubTabOption<T extends string> {
  key: T;
  label: string;
  icon?: AppIconName;
  badgeCount?: number;
}

interface SegmentedTabsProps<T extends string> {
  options: Array<SubTabOption<T>>;
  activeKey: T;
  onChange: (key: T) => void;
}

export function SegmentedTabs<T extends string>({
  options,
  activeKey,
  onChange
}: SegmentedTabsProps<T>) {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {options.map((opt) => {
          const isActive = opt.key === activeKey;
          return (
            <Pressable
              key={opt.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              onPress={() => onChange(opt.key)}
              style={({ pressed }) => [
                styles.pill,
                isActive ? styles.pillActive : styles.pillIdle,
                pressed && styles.pressed
              ]}
            >
              {opt.icon && (
                <AppIcon
                  name={opt.icon}
                  size={15}
                  color={
                    isActive ? theme.colors.onDark : theme.colors.textSecondary
                  }
                />
              )}
              <Text style={[styles.label, isActive && styles.labelActive]}>
                {opt.label}
              </Text>
              {typeof opt.badgeCount === "number" && opt.badgeCount > 0 && (
                <View
                  style={[
                    styles.countBadge,
                    isActive
                      ? styles.countBadgeActive
                      : styles.countBadgeIdle
                  ]}
                >
                  <Text
                    style={[
                      styles.countText,
                      isActive ? styles.countTextActive : styles.countTextIdle
                    ]}
                  >
                    {opt.badgeCount}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    overflow: "hidden",
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.background
  },
  row: {
    flexDirection: "row",
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    gap: theme.spacing.sm,
    alignItems: "center"
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    minHeight: 38
  },
  pillActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary
  },
  pillIdle: {
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border
  },
  pressed: {
    opacity: 0.8
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  labelActive: {
    color: theme.colors.onDark
  },
  countBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center"
  },
  countBadgeActive: {
    backgroundColor: theme.colors.accent
  },
  countBadgeIdle: {
    backgroundColor: theme.colors.surfaceMuted
  },
  countText: {
    fontSize: 10.5,
    fontWeight: "700",
    fontVariant: ["tabular-nums"]
  },
  countTextActive: {
    color: theme.colors.onDark
  },
  countTextIdle: {
    color: theme.colors.textPrimary
  }
});
