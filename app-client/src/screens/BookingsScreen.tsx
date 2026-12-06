import React, { useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions
} from "react-native";
import {
  BOOKING_STATUS_LABELS,
  BRAND_CONFIG,
  type Booking,
  type ServiceType
} from "@drivepro/shared";
import { BookingDetailSheet } from "../components/BookingDetailSheet";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { SectionCard } from "../components/ui/SectionCard";
import { SegmentedTabs, type SubTabOption } from "../components/ui/SegmentedTabs";
import { useClientApp } from "../context/ClientAppContext";
import { theme, typography } from "../theme/tokens";
import type { BookingsSubTab } from "../types/clientApp";

export function BookingsScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 840;

  const {
    userId,
    setBrowsingGuest,
    bookingsSubTab,
    setBookingsSubTab,
    activeBookings,
    scheduledBookings,
    historyBookings,
    bookings,
    tripReviews,
    selectedBooking,
    setSelectedBooking,
    loadBookingDetails,
    applyBookingPrefill,
    loadingSync,
    syncError,
    refreshLiveData
  } = useClientApp();

  const [serviceFilter, setServiceFilter] = useState<"all" | ServiceType>("all");

  const subTabs: Array<SubTabOption<BookingsSubTab>> = useMemo(
    () => [
      {
        key: "active",
        label: "Active",
        icon: "navigate-outline",
        badgeCount: activeBookings.length
      },
      {
        key: "scheduled",
        label: "Scheduled",
        icon: "calendar-outline",
        badgeCount: scheduledBookings.length
      },
      {
        key: "history",
        label: "History",
        icon: "time-outline",
        badgeCount: historyBookings.length
      }
    ],
    [activeBookings.length, scheduledBookings.length, historyBookings.length]
  );

  const activeList = useMemo(() => {
    const base =
      bookingsSubTab === "active"
        ? activeBookings
        : bookingsSubTab === "scheduled"
        ? scheduledBookings
        : historyBookings;

    if (serviceFilter === "all") return base;
    return base.filter((b) => b.service_type === serviceFilter);
  }, [
    bookingsSubTab,
    activeBookings,
    scheduledBookings,
    historyBookings,
    serviceFilter
  ]);

  function handleRebook(item: Booking) {
    applyBookingPrefill({
      serviceType: item.service_type,
      pickupAddress: item.pickup_address,
      destinationAddress: item.destination_address,
      estimatedDistanceKm: String(item.estimated_distance_km || ""),
      showroomName: item.showroom_name ?? undefined,
      vehicleMake: item.vehicle_make ?? undefined,
      vehicleModel: item.vehicle_model ?? undefined,
      vehicleTransmission:
        item.vehicle_transmission === "automatic" ||
        item.vehicle_transmission === "manual"
          ? item.vehicle_transmission
          : undefined
    });
  }

  return (
    <View style={styles.root}>
      <View style={styles.topHeader}>
        <View style={styles.rowBetween}>
          <View style={styles.headerTextCol}>
            <Text style={typography.title}>Your Bookings</Text>
            <Text style={typography.caption}>
              Live milestones, driver details &amp; showroom handover records
            </Text>
          </View>
          <Button
            title="Refresh"
            variant="outline"
            size="sm"
            loading={loadingSync}
            onPress={refreshLiveData}
          />
        </View>
      </View>

      {!isWide && (
        <SegmentedTabs
          options={subTabs}
          activeKey={bookingsSubTab}
          onChange={setBookingsSubTab}
        />
      )}

      <ScrollView
        contentContainerStyle={[
          styles.scrollBody,
          !isWide && styles.scrollBodyMobile
        ]}
        refreshControl={
          <RefreshControl
            refreshing={loadingSync}
            onRefresh={refreshLiveData}
          />
        }
      >
        {syncError && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText} selectable>
              {syncError}
            </Text>
          </View>
        )}

        {userId && bookings.length > 0 && (
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={typography.caption}>Total</Text>
              <Text style={typography.monoStat}>{bookings.length}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={typography.caption}>Active</Text>
              <Text style={typography.monoStat}>{activeBookings.length}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={typography.caption}>Completed</Text>
              <Text style={typography.monoStat}>
                {bookings.filter((b) => b.status === "trip_completed").length}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.filterRow}>
          {(
            [
              { key: "all", label: "All Services" },
              { key: "driver_for_my_car", label: "Driver for My Car" },
              { key: "showroom_delivery", label: "Showroom Delivery" }
            ] as const
          ).map((opt) => {
            const active = serviceFilter === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => setServiceFilter(opt.key)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {!userId ? (
          <SectionCard tone="muted">
            <Text style={typography.sectionTitle}>
              Sign in to view your bookings
            </Text>
            <Text style={typography.body}>
              Your active requests, assigned driver contact, live milestones,
              and showroom handover photos load here after mobile OTP sign in.
            </Text>
            <Button
              title="Go to Sign In"
              variant="accent"
              size="sm"
              onPress={() => setBrowsingGuest(false)}
            />
          </SectionCard>
        ) : activeList.length === 0 ? (
          <SectionCard tone="muted">
            <Text style={typography.sectionTitle}>
              {bookingsSubTab === "active"
                ? "No active trips right now"
                : bookingsSubTab === "scheduled"
                ? "No scheduled trips"
                : "No completed or cancelled bookings yet"}
            </Text>
            <Text style={typography.body}>
              Submit a Driver for My Car or Showroom Delivery request from the
              Book tab to track it live here.
            </Text>
          </SectionCard>
        ) : (
          <View style={isWide ? styles.wideGrid : styles.stack}>
            {activeList.map((item) => {
              const isShowroom = item.service_type === "showroom_delivery";
              const isDone =
                item.status === "trip_completed" ||
                item.status === "cancelled";

              return (
                <View
                  key={item.id}
                  style={isWide ? styles.wideCardHalf : undefined}
                >
                  <SectionCard>
                    <View style={styles.rowBetween}>
                      <View style={styles.badgePair}>
                        <Badge
                          label={
                            isShowroom
                              ? "Showroom Delivery"
                              : "Driver for My Car"
                          }
                          tone={isShowroom ? "secondary" : "accent"}
                        />
                        <Badge
                          label={BOOKING_STATUS_LABELS[item.status]}
                          tone={
                            item.status === "cancelled"
                              ? "danger"
                              : item.status === "trip_completed"
                              ? "accent"
                              : "warning"
                          }
                        />
                        {tripReviews[item.id] && (
                          <Badge
                            label={`${tripReviews[item.id].rating}★ Rated`}
                            tone="secondary"
                          />
                        )}
                      </View>
                      <Text style={styles.fareText}>
                        {BRAND_CONFIG.currencySymbol}
                        {item.final_fare_inr ?? item.estimated_fare_inr}
                      </Text>
                    </View>

                    <Text style={typography.label}>
                      {item.booking_code}
                      {item.vehicle_make
                        ? ` · ${item.vehicle_make} ${item.vehicle_model ?? ""}`
                        : ""}
                    </Text>

                    <View style={styles.routeBox}>
                      <Text style={styles.routeLine} numberOfLines={2}>
                        Pickup: {item.pickup_address}
                      </Text>
                      <Text style={styles.routeLine} numberOfLines={2}>
                        Drop: {item.destination_address}
                      </Text>
                    </View>

                    <View style={styles.rowBetween}>
                      <Text style={typography.caption}>
                        {item.booking_timing === "scheduled"
                          ? "Scheduled"
                          : "Immediate"}{" "}
                        · {item.estimated_distance_km} km
                      </Text>
                      <Badge
                        label={
                          item.payment_status === "paid" ? "PAID" : "UNPAID"
                        }
                        tone={
                          item.payment_status === "paid" ? "accent" : "neutral"
                        }
                      />
                    </View>

                    <View style={styles.cardActions}>
                      <Button
                        title={isDone ? "View Receipt & Log" : "Track & Details"}
                        variant={isDone ? "outline" : "primary"}
                        size="sm"
                        icon={
                          isDone ? "receipt-outline" : "navigate-circle-outline"
                        }
                        style={styles.flexBtn}
                        onPress={() => loadBookingDetails(item)}
                      />
                      {isDone && (
                        <Button
                          title="Rebook"
                          variant="accent"
                          size="sm"
                          icon="refresh"
                          style={styles.flexBtn}
                          onPress={() => handleRebook(item)}
                        />
                      )}
                    </View>
                  </SectionCard>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <BookingDetailSheet
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onRebook={handleRebook}
      />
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
  headerTextCol: {
    flex: 1,
    minWidth: 0
  },
  scrollBody: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl
  },
  scrollBodyMobile: {
    paddingBottom: 112
  },
  stack: { gap: theme.spacing.md },
  wideGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.md
  },
  wideCardHalf: {
    width: "48.8%"
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: theme.spacing.sm
  },
  badgePair: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    flex: 1
  },
  fareText: {
    fontSize: 16,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    color: theme.colors.accent
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary
  },
  filterText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  filterTextActive: { color: theme.colors.onDark },
  routeBox: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: 4
  },
  routeLine: {
    fontSize: 13.5,
    lineHeight: 19,
    color: theme.colors.textPrimary,
    fontWeight: "500"
  },
  cardActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm
  },
  flexBtn: {
    flexGrow: 1,
    flexBasis: 120
  },
  errorBox: {
    backgroundColor: theme.colors.dangerSoft,
    padding: 12,
    borderRadius: theme.radius.md
  },
  errorText: {
    color: theme.colors.danger,
    fontSize: 13
  },
  statsRow: {
    flexDirection: "row",
    gap: theme.spacing.sm
  },
  statBox: {
    flex: 1,
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: 2
  }
});
