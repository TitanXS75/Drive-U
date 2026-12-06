import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View
} from "react-native";
import { Badge } from "../../components/ui/Badge";
import { SectionCard } from "../../components/ui/SectionCard";
import { useClientApp } from "../../context/ClientAppContext";
import { theme, typography } from "../../theme/tokens";
import { ProfilePageHeader } from "./ProfilePageHeader";

export function ProfileNotificationsScreen() {
  const {
    appSettings,
    updateNotificationPrefs,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead
  } = useClientApp();

  return (
    <View style={styles.root}>
      <ProfilePageHeader
        title="Notifications"
        subtitle="Manage alert preferences & review trip updates"
        badgeLabel={unreadCount > 0 ? `${unreadCount} Unread` : "All Read"}
        badgeTone={unreadCount > 0 ? "warning" : "accent"}
      />

      <ScrollView contentContainerStyle={styles.scrollBody}>
        <SectionCard>
          <Text style={typography.sectionTitle}>Alert Preferences</Text>
          <View style={styles.toggleRow}>
            <View style={styles.flex1}>
              <Text style={typography.label}>Trip Status Updates</Text>
              <Text style={typography.caption}>
                Alerts when your booking moves through trip milestones
              </Text>
            </View>
            <Switch
              value={appSettings.notifications.tripStatusAlerts}
              onValueChange={(v) =>
                updateNotificationPrefs({ tripStatusAlerts: v })
              }
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.toggleRow}>
            <View style={styles.flex1}>
              <Text style={typography.label}>
                Driver Assignment &amp; Arrival
              </Text>
              <Text style={typography.caption}>
                Alert when Operations assigns a driver or driver arrives
              </Text>
            </View>
            <Switch
              value={appSettings.notifications.driverArrivalAlerts}
              onValueChange={(v) =>
                updateNotificationPrefs({ driverArrivalAlerts: v })
              }
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.toggleRow}>
            <View style={styles.flex1}>
              <Text style={typography.label}>Scheduled Trip Reminders</Text>
              <Text style={typography.caption}>
                Reminders ahead of your scheduled pickup or showroom slot
              </Text>
            </View>
            <Switch
              value={appSettings.notifications.scheduleReminders}
              onValueChange={(v) =>
                updateNotificationPrefs({ scheduleReminders: v })
              }
            />
          </View>
        </SectionCard>

        <View style={styles.rowBetween}>
          <Text style={typography.sectionTitle}>Recent Alerts</Text>
          {unreadCount > 0 && (
            <Pressable onPress={markAllNotificationsRead}>
              <Text style={styles.linkText}>Mark all read</Text>
            </Pressable>
          )}
        </View>

        {notifications.length === 0 ? (
          <SectionCard tone="muted">
            <Text style={typography.headline}>No notifications yet</Text>
            <Text style={typography.body}>
              Live driver assignments and booking status updates will appear
              here automatically.
            </Text>
          </SectionCard>
        ) : (
          notifications.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => markNotificationRead(item.id)}
            >
              <SectionCard tone={item.read ? "default" : "warm"}>
                <View style={styles.rowBetween}>
                  <Badge
                    label={item.category.toUpperCase()}
                    tone="secondary"
                  />
                  <Text style={typography.caption}>{item.timestamp}</Text>
                </View>
                <Text style={typography.headline}>{item.title}</Text>
                <Text style={typography.body}>{item.body}</Text>
              </SectionCard>
            </Pressable>
          ))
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
  scrollBody: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: theme.spacing.sm
  },
  flex1: { flex: 1 },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border
  },
  linkText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: theme.colors.secondary
  }
});
