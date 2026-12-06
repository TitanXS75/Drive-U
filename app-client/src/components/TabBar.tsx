import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../theme/tokens";
import type { ClientTab } from "../types/clientApp";
import { AppIcon, type AppIconName } from "./ui/AppIcon";

interface TabBarProps {
  activeTab: ClientTab;
  onSelect: (tab: ClientTab) => void;
  activeBookingsCount?: number;
  unreadAlertsCount?: number;
}

const TABS: Array<{
  key: ClientTab;
  label: string;
  icon: AppIconName;
  activeIcon: AppIconName;
}> = [
  { key: "home", label: "Home", icon: "compass-outline", activeIcon: "compass" },
  {
    key: "bookings",
    label: "Bookings",
    icon: "navigate-circle-outline",
    activeIcon: "navigate-circle"
  },
  { key: "garage", label: "Garage", icon: "car-outline", activeIcon: "car" },
  {
    key: "profile",
    label: "Profile",
    icon: "person-circle-outline",
    activeIcon: "person-circle"
  }
];

export function TabBar({
  activeTab,
  onSelect,
  activeBookingsCount = 0,
  unreadAlertsCount = 0
}: TabBarProps) {
  return (
    <View style={styles.outer} pointerEvents="box-none">
      <View style={styles.bar} accessibilityRole="tablist">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const badgeCount =
            tab.key === "bookings"
              ? activeBookingsCount
              : tab.key === "home"
              ? unreadAlertsCount
              : 0;

          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
              style={({ pressed }) => [
                styles.tab,
                isActive && styles.tabActive,
                pressed && !isActive && styles.tabPressed
              ]}
              onPress={() => onSelect(tab.key)}
            >
              <View style={styles.iconWrap}>
                <AppIcon
                  name={isActive ? tab.activeIcon : tab.icon}
                  size={20}
                  color={
                    isActive ? theme.colors.onDark : theme.colors.textSecondary
                  }
                />
                {badgeCount > 0 && (
                  <View
                    style={[styles.badgeDot, isActive && styles.badgeDotActive]}
                  >
                    <Text style={styles.badgeText}>
                      {badgeCount > 9 ? "9+" : badgeCount}
                    </Text>
                  </View>
                )}
              </View>
              <Text
                style={[styles.label, isActive && styles.labelActive]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
    paddingTop: theme.spacing.xs
  },
  bar: {
    flexDirection: "row",
    borderRadius: 24,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    paddingHorizontal: 6,
    paddingVertical: 6,
    gap: 4,
    boxShadow: theme.shadows.overlay
  },
  tab: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 6,
    borderRadius: 18,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    gap: 2
  },
  tabActive: {
    backgroundColor: theme.colors.primary
  },
  tabPressed: {
    backgroundColor: theme.colors.surfaceMuted
  },
  iconWrap: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center"
  },
  badgeDot: {
    position: "absolute",
    top: -4,
    right: -10,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    backgroundColor: theme.colors.accent,
    alignItems: "center",
    justifyContent: "center"
  },
  badgeDotActive: {
    backgroundColor: theme.colors.secondary
  },
  badgeText: {
    fontSize: 9.5,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
    color: theme.colors.onDark
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  labelActive: {
    color: theme.colors.onDark
  }
});
