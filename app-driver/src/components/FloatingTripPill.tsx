import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BOOKING_STATUS_LABELS } from "@drivepro/shared";
import { useDriverApp } from "../context/DriverAppContext";
import { theme } from "../theme/tokens";
import { AppIcon } from "./ui/AppIcon";

export function FloatingTripPill() {
  const { myAcceptedTrips, activeTab, selectBooking, setActiveSubTab } = useDriverApp();

  const liveJob = myAcceptedTrips[0] ?? null;

  if (!liveJob || activeTab === "active") return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Return to active trip ${liveJob.booking_code}`}
      onPress={() => {
        setActiveSubTab("live");
        selectBooking(liveJob, "active");
      }}
      style={({ pressed }) => [styles.pill, pressed && { opacity: 0.9 }]}
    >
      <View style={styles.pulseDot} />
      <View style={styles.textWrap}>
        <Text style={styles.title} numberOfLines={1}>
          {liveJob.booking_code} · {BOOKING_STATUS_LABELS[liveJob.status]}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {liveJob.service_type === "showroom_delivery"
            ? liveJob.showroom_name ?? "Showroom Delivery"
            : liveJob.pickup_address}
        </Text>
      </View>
      <View style={styles.ctaChip}>
        <Text style={styles.ctaText}>Open</Text>
        <AppIcon name="arrow-forward" size={14} color={theme.colors.onDark} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.lg,
    borderCurve: "continuous",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    boxShadow: theme.shadows.raised
  },
  pulseDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#34D399"
  },
  textWrap: {
    flex: 1,
    gap: 1
  },
  title: {
    fontSize: 12.5,
    fontWeight: "700",
    color: theme.colors.onDark
  },
  sub: {
    fontSize: 11.5,
    color: theme.colors.onDarkMuted
  },
  ctaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radius.pill
  },
  ctaText: {
    fontSize: 12,
    fontWeight: "700",
    color: theme.colors.onDark
  }
});
