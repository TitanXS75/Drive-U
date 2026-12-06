import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BOOKING_STATUS_LABELS } from "@drivepro/shared";
import { useClientApp } from "../context/ClientAppContext";
import { theme } from "../theme/tokens";
import { AppIcon } from "./ui/AppIcon";

export function FloatingBookingPill() {
  const {
    activeBookings,
    activeTab,
    setActiveTab,
    setBookingsSubTab,
    closeBookingRoute,
    closeProfileRoute,
    loadBookingDetails
  } = useClientApp();

  const liveBooking = activeBookings[0] ?? null;

  if (!liveBooking || activeTab === "bookings") return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Track active booking ${liveBooking.booking_code}`}
      onPress={() => {
        closeBookingRoute();
        closeProfileRoute();
        setBookingsSubTab("active");
        setActiveTab("bookings");
        loadBookingDetails(liveBooking);
      }}
      style={({ pressed }) => [styles.pill, pressed && { opacity: 0.9 }]}
    >
      <View style={styles.pulseDot} />
      <View style={styles.textWrap}>
        <Text style={styles.title} numberOfLines={1}>
          {liveBooking.booking_code} · {BOOKING_STATUS_LABELS[liveBooking.status]}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {liveBooking.service_type === "showroom_delivery"
            ? liveBooking.showroom_name ?? "Showroom Delivery"
            : `${liveBooking.pickup_address} → ${liveBooking.destination_address}`}
        </Text>
      </View>
      <View style={styles.ctaChip}>
        <Text style={styles.ctaText}>Track</Text>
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
