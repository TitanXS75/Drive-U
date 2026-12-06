import React, { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { BRAND_CONFIG } from "@drivepro/shared";
import { useDriverApp } from "../context/DriverAppContext";
import { theme, typography } from "../theme/tokens";
import type {
  ActiveSubTab,
  BookingsSubTab,
  DriverTab,
  EarningsSubTab,
  HomeSubTab,
  ProfileSubTab
} from "../types/driverApp";
import { AppIcon, type AppIconName } from "./ui/AppIcon";
import { Badge } from "./ui/Badge";

interface NavItem {
  key: DriverTab;
  label: string;
  icon: AppIconName;
  activeIcon: AppIconName;
  subItems: Array<{ key: string; label: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    key: "home",
    label: "Home",
    icon: "compass-outline",
    activeIcon: "compass",
    subItems: [
      { key: "dashboard", label: "Dashboard" },
      { key: "zones", label: "Service Zones" },
      { key: "alerts", label: "Alerts" }
    ]
  },
  {
    key: "bookings",
    label: "Trips",
    icon: "car-outline",
    activeIcon: "car",
    subItems: [
      { key: "available", label: "Available Trips" },
      { key: "my_trips", label: "My Trips" },
      { key: "scheduled", label: "Scheduled" },
      { key: "history", label: "History" }
    ]
  },
  {
    key: "active",
    label: "Active Trip",
    icon: "navigate-circle-outline",
    activeIcon: "navigate-circle",
    subItems: [
      { key: "live", label: "Live Milestones" },
      { key: "checklists", label: "Checklists & Photos" },
      { key: "summary", label: "Trip Summary" }
    ]
  },
  {
    key: "earnings",
    label: "Earnings",
    icon: "wallet-outline",
    activeIcon: "wallet",
    subItems: [
      { key: "overview", label: "Overview" },
      { key: "settlements", label: "Settlements" },
      { key: "score", label: "Approval & Metrics" }
    ]
  },
  {
    key: "profile",
    label: "Profile",
    icon: "person-circle-outline",
    activeIcon: "person-circle",
    subItems: [
      { key: "account", label: "Account" },
      { key: "kyc", label: "KYC & Documents" },
      { key: "training", label: "Training & Quiz" },
      { key: "support", label: "Support" }
    ]
  }
];

const SUB_ITEM_HEIGHT = 38;

interface SidebarNavGroupProps {
  item: NavItem;
  isActive: boolean;
  isExpanded: boolean;
  badgeCount: number;
  currentSub: string;
  reduceMotion: boolean;
  onPressTab: () => void;
  onSelectSub: (subKey: string) => void;
}

function SidebarNavGroup({
  item,
  isActive,
  isExpanded,
  badgeCount,
  currentSub,
  reduceMotion,
  onPressTab,
  onSelectSub
}: SidebarNavGroupProps) {
  const progress = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: isExpanded ? 1 : 0,
      duration: reduceMotion ? 0 : 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false
    }).start();
  }, [isExpanded, reduceMotion, progress]);

  const maxExpandedHeight = item.subItems.length * SUB_ITEM_HEIGHT + 10;

  const dropdownHeight = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, maxExpandedHeight]
  });

  const dropdownOpacity = progress.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [0, 0.25, 1]
  });

  const dropdownTranslateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-6, 0]
  });

  const chevronRotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"]
  });

  return (
    <View style={styles.navGroup}>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: isActive, expanded: isExpanded }}
        onPress={onPressTab}
        style={({ pressed }) => [
          styles.navItem,
          isActive && styles.navItemActive,
          pressed && !isActive && styles.navItemPressed
        ]}
      >
        <AppIcon
          name={isActive ? item.activeIcon : item.icon}
          size={19}
          color={isActive ? theme.colors.onDark : theme.colors.textSecondary}
        />
        <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
          {item.label}
        </Text>
        {badgeCount > 0 && (
          <View
            style={[
              styles.countPill,
              isActive ? styles.countPillActive : styles.countPillIdle
            ]}
          >
            <Text
              style={[
                styles.countText,
                isActive && { color: theme.colors.onDark }
              ]}
            >
              {badgeCount}
            </Text>
          </View>
        )}
        <Animated.View style={{ transform: [{ rotate: chevronRotate }] }}>
          <AppIcon
            name="chevron-down"
            size={15}
            color={isActive ? theme.colors.onDarkMuted : theme.colors.textMuted}
          />
        </Animated.View>
      </Pressable>

      <Animated.View
        style={[
          styles.dropdownClip,
          {
            height: dropdownHeight,
            opacity: dropdownOpacity
          }
        ]}
        pointerEvents={isExpanded ? "auto" : "none"}
      >
        <Animated.View
          style={[
            styles.subList,
            { transform: [{ translateY: dropdownTranslateY }] }
          ]}
        >
          {item.subItems.map((sub) => {
            const subSelected = isActive && currentSub === sub.key;
            return (
              <Pressable
                key={sub.key}
                onPress={() => onSelectSub(sub.key)}
                style={({ pressed }) => [
                  styles.subItem,
                  subSelected && styles.subItemActive,
                  pressed && !subSelected && styles.subItemPressed
                ]}
              >
                <View
                  style={[
                    styles.subDot,
                    subSelected && styles.subDotActive
                  ]}
                />
                <Text
                  style={[
                    styles.subLabel,
                    subSelected && styles.subLabelActive
                  ]}
                >
                  {sub.label}
                </Text>
              </Pressable>
            );
          })}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

export function SideNav() {
  const {
    userId,
    profile,
    isOnline,
    activeTab,
    setActiveTab,
    homeSubTab,
    setHomeSubTab,
    bookingsSubTab,
    setBookingsSubTab,
    activeSubTab,
    setActiveSubTab,
    earningsSubTab,
    setEarningsSubTab,
    profileSubTab,
    setProfileSubTab,
    availableTrips,
    myAcceptedTrips,
    unreadCount,
    setBrowsingGuest
  } = useDriverApp();

  const [expandedTab, setExpandedTab] = useState<DriverTab | null>(activeTab);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduceMotion)
      .catch(() => {});
  }, []);

  useEffect(() => {
    setExpandedTab(activeTab);
  }, [activeTab]);

  function getActiveSubKey(tab: DriverTab): string {
    switch (tab) {
      case "home":
        return homeSubTab;
      case "bookings":
        return bookingsSubTab;
      case "active":
        return activeSubTab;
      case "earnings":
        return earningsSubTab;
      case "profile":
        return profileSubTab;
    }
  }

  function handlePressTab(tab: DriverTab) {
    if (activeTab === tab) {
      setExpandedTab((prev) => (prev === tab ? null : tab));
    } else {
      setActiveTab(tab);
      setExpandedTab(tab);
    }
  }

  function handleSelectSub(tab: DriverTab, subKey: string) {
    setActiveTab(tab);
    setExpandedTab(tab);
    switch (tab) {
      case "home":
        setHomeSubTab(subKey as HomeSubTab);
        break;
      case "bookings":
        setBookingsSubTab(subKey as BookingsSubTab);
        break;
      case "active":
        setActiveSubTab(subKey as ActiveSubTab);
        break;
      case "earnings":
        setEarningsSubTab(subKey as EarningsSubTab);
        break;
      case "profile":
        setProfileSubTab(subKey as ProfileSubTab);
        break;
    }
  }

  function getBadgeCount(tab: DriverTab): number {
    if (tab === "bookings") return availableTrips.length;
    if (tab === "active") return myAcceptedTrips.length;
    if (tab === "home") return unreadCount;
    return 0;
  }

  return (
    <View style={styles.sidebar} accessibilityRole="tablist">
      <View style={styles.brandBlock}>
        <Text style={typography.sectionTitle}>{BRAND_CONFIG.appName} Driver</Text>
        <View style={styles.brandMeta}>
          <Badge label={BRAND_CONFIG.defaultCity} tone="secondary" />
          <Badge
            label={!userId ? "Not Signed In" : isOnline ? "Online" : "Offline"}
            tone={!userId ? "neutral" : isOnline ? "accent" : "warning"}
          />
        </View>
      </View>

      <ScrollView
        style={styles.navScroll}
        contentContainerStyle={styles.navList}
        showsVerticalScrollIndicator={false}
      >
        {NAV_ITEMS.map((item) => (
          <SidebarNavGroup
            key={item.key}
            item={item}
            isActive={activeTab === item.key}
            isExpanded={expandedTab === item.key}
            badgeCount={getBadgeCount(item.key)}
            currentSub={getActiveSubKey(item.key)}
            reduceMotion={reduceMotion}
            onPressTab={() => handlePressTab(item.key)}
            onSelectSub={(subKey) => handleSelectSub(item.key, subKey)}
          />
        ))}
      </ScrollView>

      <View style={styles.footer}>
        {userId ? (
          <View style={styles.userBox}>
            <AppIcon
              name="person-circle-outline"
              size={22}
              color={theme.colors.primary}
            />
            <View style={styles.userText}>
              <Text style={typography.label} numberOfLines={1}>
                {profile?.full_name || "Driver Account"}
              </Text>
              <Text style={typography.caption} numberOfLines={1}>
                {profile?.phone || "Signed In"}
              </Text>
            </View>
          </View>
        ) : (
          <Pressable
            onPress={() => setBrowsingGuest(false)}
            style={styles.signInBtn}
          >
            <AppIcon name="log-in-outline" size={18} color={theme.colors.onDark} />
            <Text style={styles.signInBtnText}>Sign In</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 256,
    backgroundColor: theme.colors.card,
    borderRightWidth: 1,
    borderRightColor: theme.colors.border,
    padding: theme.spacing.lg,
    gap: theme.spacing.lg
  },
  brandBlock: {
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border
  },
  brandMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6
  },
  navScroll: {
    flex: 1
  },
  navList: {
    gap: 6
  },
  navGroup: {
    gap: 2
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: theme.radius.md,
    borderCurve: "continuous"
  },
  navItemActive: {
    backgroundColor: theme.colors.primary
  },
  navItemPressed: {
    backgroundColor: theme.colors.surfaceMuted
  },
  navLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  navLabelActive: {
    color: theme.colors.onDark
  },
  countPill: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center"
  },
  countPillActive: {
    backgroundColor: theme.colors.accent
  },
  countPillIdle: {
    backgroundColor: theme.colors.surfaceMuted
  },
  countText: {
    fontSize: 11,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
    color: theme.colors.textPrimary
  },
  dropdownClip: {
    overflow: "hidden"
  },
  subList: {
    marginLeft: 18,
    paddingLeft: 10,
    paddingTop: 4,
    paddingBottom: 4,
    borderLeftWidth: 1.5,
    borderLeftColor: theme.colors.border,
    gap: 2
  },
  subItem: {
    height: SUB_ITEM_HEIGHT - 2,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    borderRadius: theme.radius.sm,
    borderCurve: "continuous"
  },
  subItemActive: {
    backgroundColor: theme.colors.accentSoft
  },
  subItemPressed: {
    backgroundColor: theme.colors.surfaceMuted
  },
  subDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.borderStrong
  },
  subDotActive: {
    backgroundColor: theme.colors.accent
  },
  subLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: theme.colors.textSecondary
  },
  subLabelActive: {
    fontWeight: "700",
    color: theme.colors.accentHover
  },
  footer: {
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border
  },
  userBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  userText: {
    flex: 1
  },
  signInBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: theme.colors.secondary,
    paddingVertical: 11,
    borderRadius: theme.radius.md
  },
  signInBtnText: {
    color: theme.colors.onDark,
    fontSize: 13.5,
    fontWeight: "700"
  }
});
