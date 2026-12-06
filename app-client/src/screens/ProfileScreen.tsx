import React, { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppIcon, type AppIconName } from "../components/ui/AppIcon";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { SectionCard } from "../components/ui/SectionCard";
import { useClientApp } from "../context/ClientAppContext";
import { APP_LANGUAGE_OPTIONS } from "../data/clientCatalog";
import { theme, typography } from "../theme/tokens";
import type { ProfileSectionRoute } from "../types/clientApp";

export function ProfileScreen() {
  const {
    userId,
    setBrowsingGuest,
    profile,
    appSettings,
    unreadCount,
    emergencyContacts,
    openProfileRoute,
    signOut
  } = useClientApp();

  const activeLanguage = useMemo(
    () =>
      APP_LANGUAGE_OPTIONS.find((l) => l.key === appSettings.language) ??
      APP_LANGUAGE_OPTIONS[0],
    [appSettings.language]
  );

  const menuItems: Array<{
    key: ProfileSectionRoute;
    title: string;
    subtitle: string;
    icon: AppIconName;
    pill?: string;
    pillTone?: "accent" | "secondary" | "warning" | "danger" | "neutral";
  }> = [
    {
      key: "account",
      title: "Account",
      subtitle: userId
        ? `${profile?.full_name || "Customer"} · ${profile?.phone ?? "Signed In"}`
        : "Sign in to manage name & email",
      icon: "person-outline",
      pill: userId ? "Verified" : "Guest",
      pillTone: userId ? "accent" : "neutral"
    },
    {
      key: "settings",
      title: "Settings",
      subtitle: "Language, default car transmission & city",
      icon: "settings-outline",
      pill: activeLanguage.nativeLabel,
      pillTone: "secondary"
    },
    {
      key: "notifications",
      title: "Notifications",
      subtitle: "Trip status alerts, driver arrival & reminders",
      icon: "notifications-outline",
      pill: unreadCount > 0 ? `${unreadCount} New` : undefined,
      pillTone: "warning"
    },
    {
      key: "safety",
      title: "Safety & SOS",
      subtitle:
        emergencyContacts.length > 0
          ? `${emergencyContacts.length} emergency contact${
              emergencyContacts.length === 1 ? "" : "s"
            } saved · 112 & Dispatch`
          : "Emergency 112, contacts & DrivePro safety standards",
      icon: "shield-checkmark-outline"
    },
    {
      key: "help",
      title: "Help & FAQs",
      subtitle: "Pune operations support & common questions",
      icon: "help-circle-outline"
    }
  ];

  return (
    <View style={styles.root}>
      <View style={styles.topHeader}>
        <Text style={typography.title}>Profile &amp; Settings</Text>
        <Text style={typography.caption}>{activeLanguage.profileSubtitle}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollBody}>
        <SectionCard tone="warm">
          <View style={styles.identityRow}>
            <View style={styles.avatar}>
              <AppIcon
                name="person"
                size={24}
                color={theme.colors.onDark}
              />
            </View>
            <View style={styles.flex1}>
              <Text style={typography.headline} numberOfLines={1}>
                {userId
                  ? profile?.full_name || "DrivePro Customer"
                  : "Guest Preview"}
              </Text>
              <Text style={typography.caption} numberOfLines={1}>
                {userId
                  ? profile?.phone ?? "Verified mobile session"
                  : "Sign in to book drivers & save preferences"}
              </Text>
            </View>
            <Badge
              label={userId ? "VERIFIED" : "GUEST"}
              tone={userId ? "accent" : "neutral"}
            />
          </View>
        </SectionCard>

        <View style={styles.menuCard}>
          {menuItems.map((item, idx) => (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityLabel={`Open ${item.title}`}
              onPress={() => openProfileRoute(item.key)}
              style={({ pressed }) => [
                styles.menuRow,
                idx > 0 && styles.menuRowBorder,
                pressed && styles.menuRowPressed
              ]}
            >
              <View style={styles.iconBox}>
                <AppIcon
                  name={item.icon}
                  size={20}
                  color={theme.colors.primary}
                />
              </View>
              <View style={styles.flex1}>
                <Text style={typography.headline}>{item.title}</Text>
                <Text style={typography.caption} numberOfLines={1}>
                  {item.subtitle}
                </Text>
              </View>
              {item.pill && (
                <Badge
                  label={item.pill}
                  tone={item.pillTone ?? "neutral"}
                />
              )}
              <AppIcon
                name="chevron-forward"
                size={18}
                color={theme.colors.textMuted}
              />
            </Pressable>
          ))}
        </View>

        {userId ? (
          <Button
            title="Sign Out"
            variant="outline"
            icon="log-out-outline"
            onPress={signOut}
          />
        ) : (
          <Button
            title="Sign In with Mobile OTP"
            variant="accent"
            icon="log-in-outline"
            onPress={() => setBrowsingGuest(false)}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minWidth: 0,
    overflow: "hidden",
    backgroundColor: theme.colors.background
  },
  topHeader: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xs
  },
  scrollBody: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: 112
  },
  identityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center"
  },
  flex1: { flex: 1 },
  menuCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: "hidden",
    boxShadow: theme.shadows.card
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md + 2
  },
  menuRowBorder: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border
  },
  menuRowPressed: {
    backgroundColor: theme.colors.surfaceMuted
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center"
  }
});
