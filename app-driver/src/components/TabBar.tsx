import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../theme/tokens";

export type DriverTab = "jobs" | "active" | "earnings" | "profile";

interface TabBarProps {
  activeTab: DriverTab;
  onSelect: (tab: DriverTab) => void;
}

const TABS: Array<{ key: DriverTab; label: string }> = [
  { key: "jobs", label: "Jobs" },
  { key: "active", label: "Active" },
  { key: "earnings", label: "Earnings" },
  { key: "profile", label: "Profile" }
];

export function TabBar({ activeTab, onSelect }: TabBarProps) {
  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {TABS.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            style={[styles.tab, isActive && styles.tabActive]}
            onPress={() => onSelect(tab.key)}
          >
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    gap: theme.spacing.xs
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    alignItems: "center",
    justifyContent: "center"
  },
  tabActive: {
    backgroundColor: theme.colors.primary
  },
  label: {
    fontSize: 12.5,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  labelActive: {
    color: theme.colors.onDark
  }
});
