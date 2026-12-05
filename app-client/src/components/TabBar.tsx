import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../theme/tokens";

export type ClientTab = "home" | "bookings" | "profile";

interface TabBarProps {
  activeTab: ClientTab;
  onSelect: (tab: ClientTab) => void;
}

const TABS: Array<{ key: ClientTab; label: string }> = [
  { key: "home", label: "Home" },
  { key: "bookings", label: "Bookings" },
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
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    gap: theme.spacing.sm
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
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  labelActive: {
    color: theme.colors.onDark
  }
});
