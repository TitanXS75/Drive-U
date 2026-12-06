import React, { useMemo, useState } from "react";
import {
  Linking,
  Platform,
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
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { ModalSheet } from "../components/ui/ModalSheet";
import { SectionCard } from "../components/ui/SectionCard";
import { SegmentedTabs, type SubTabOption } from "../components/ui/SegmentedTabs";
import { useDriverApp } from "../context/DriverAppContext";
import { theme, typography } from "../theme/tokens";
import type { BookingsSubTab } from "../types/driverApp";

export function BookingsScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 840;

  const {
    userId,
    setBrowsingGuest,
    bookingsSubTab,
    setBookingsSubTab,
    availableTrips,
    myAcceptedTrips,
    scheduledTrips,
    historyJobs,
    selectBooking,
    acceptTrip,
    declineTrip,
    loadingSync,
    refreshLiveData
  } = useDriverApp();

  const [serviceFilter, setServiceFilter] = useState<"all" | ServiceType>("all");
  const [rejectTarget, setRejectTarget] = useState<Booking | null>(null);
  const [detailTarget, setDetailTarget] = useState<Booking | null>(null);

  const subTabs: Array<SubTabOption<BookingsSubTab>> = useMemo(
    () => [
      {
        key: "available",
        label: "Available",
        icon: "flash-outline",
        badgeCount: availableTrips.length
      },
      {
        key: "my_trips",
        label: "My Trips",
        icon: "car-sport-outline",
        badgeCount: myAcceptedTrips.length
      },
      {
        key: "scheduled",
        label: "Scheduled",
        icon: "calendar-outline",
        badgeCount: scheduledTrips.length
      },
      { key: "history", label: "History", icon: "time-outline" }
    ],
    [availableTrips.length, myAcceptedTrips.length, scheduledTrips.length]
  );

  const activeList = useMemo(() => {
    const base =
      bookingsSubTab === "available"
        ? availableTrips
        : bookingsSubTab === "my_trips"
        ? myAcceptedTrips
        : bookingsSubTab === "scheduled"
        ? scheduledTrips
        : historyJobs;

    if (serviceFilter === "all") return base;
    return base.filter((b) => b.service_type === serviceFilter);
  }, [
    bookingsSubTab,
    availableTrips,
    myAcceptedTrips,
    scheduledTrips,
    historyJobs,
    serviceFilter
  ]);

  function openDirections(address: string) {
    const q = encodeURIComponent(address);
    const url =
      Platform.OS === "ios"
        ? `http://maps.apple.com/?daddr=${q}`
        : `https://www.google.com/maps/dir/?api=1&destination=${q}`;
    Linking.openURL(url).catch(() => {});
  }

  return (
    <View style={styles.root}>
      <View style={styles.topHeader}>
        <View style={styles.rowBetween}>
          <View style={styles.headerTextCol}>
            <Text style={typography.title}>Trips</Text>
            <Text style={typography.caption}>
              View assigned trips, accept rides &amp; review trip history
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
        contentContainerStyle={[styles.scrollBody, !isWide && styles.scrollBodyMobile]}
        refreshControl={
          <RefreshControl refreshing={loadingSync} onRefresh={refreshLiveData} />
        }
      >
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
            <Text style={typography.sectionTitle}>Sign in to view trips</Text>
            <Text style={typography.body}>
              Assigned and completed Pune trips will load here after mobile OTP
              sign in.
            </Text>
            <Button
              title="Go to Sign In"
              variant="primary"
              size="sm"
              onPress={() => setBrowsingGuest(false)}
            />
          </SectionCard>
        ) : activeList.length === 0 ? (
          <SectionCard tone="muted">
            <Text style={typography.sectionTitle}>
              {bookingsSubTab === "available"
                ? "No available trips right now"
                : bookingsSubTab === "my_trips"
                ? "No accepted trips in progress"
                : bookingsSubTab === "scheduled"
                ? "No scheduled trips"
                : "No completed or cancelled trips yet"}
            </Text>
            <Text style={typography.body}>
              Pull to refresh or check back when operations assigns a trip.
            </Text>
          </SectionCard>
        ) : (
          <View style={isWide ? styles.wideGrid : styles.stack}>
            {activeList.map((item) => {
              const isShowroom = item.service_type === "showroom_delivery";
              const canAccept =
                item.status === "driver_assigned" ||
                item.status === "request_submitted";
              const isActiveRide =
                item.status !== "trip_completed" &&
                item.status !== "cancelled" &&
                !canAccept;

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
                          tone="neutral"
                        />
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
                      <Text style={styles.routeLine}>
                        Pickup: {item.pickup_address}
                      </Text>
                      <Text style={styles.routeLine}>
                        Drop: {item.destination_address}
                      </Text>
                    </View>

                    <View style={styles.cardActions}>
                      <Button
                        title="Details"
                        variant="outline"
                        size="sm"
                        style={styles.flexBtn}
                        onPress={() => setDetailTarget(item)}
                      />
                      {canAccept && (
                        <>
                          <Button
                            title="Decline"
                            variant="outline"
                            size="sm"
                            style={styles.flexBtn}
                            onPress={() => setRejectTarget(item)}
                          />
                          <Button
                            title="Accept Trip"
                            variant="accent"
                            size="sm"
                            style={styles.flexBtn}
                            onPress={() => acceptTrip(item, true)}
                          />
                        </>
                      )}
                      {isActiveRide && (
                        <Button
                          title="Open Active Trip"
                          variant="primary"
                          size="sm"
                          style={styles.flexBtn}
                          onPress={() => selectBooking(item, "active")}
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

      {/* Trip Details Modal */}
      <ModalSheet
        visible={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={detailTarget?.booking_code ?? "Trip Details"}
        subtitle={
          detailTarget
            ? BOOKING_STATUS_LABELS[detailTarget.status]
            : undefined
        }
      >
        {detailTarget && (
          <>
            <Text style={typography.body}>
              Service:{" "}
              {detailTarget.service_type === "showroom_delivery"
                ? "Showroom Delivery"
                : "Driver for My Car"}
            </Text>
            <Text style={typography.body}>
              Pickup: {detailTarget.pickup_address}
            </Text>
            <Text style={typography.body}>
              Destination: {detailTarget.destination_address}
            </Text>
            {detailTarget.showroom_name && (
              <Text style={typography.body}>
                Showroom: {detailTarget.showroom_name}
              </Text>
            )}
            {detailTarget.vehicle_make && (
              <Text style={typography.body}>
                Vehicle: {detailTarget.vehicle_make}{" "}
                {detailTarget.vehicle_model ?? ""} (
                {detailTarget.vehicle_transmission ?? "Standard"})
              </Text>
            )}
            {detailTarget.customer_notes && (
              <Text style={typography.body}>
                Notes: {detailTarget.customer_notes}
              </Text>
            )}
            <View style={styles.rowBetween}>
              <Text style={typography.label}>Estimated / Final Fare</Text>
              <Text style={styles.fareText}>
                {BRAND_CONFIG.currencySymbol}
                {detailTarget.final_fare_inr ?? detailTarget.estimated_fare_inr}
              </Text>
            </View>
            <View style={styles.cardActions}>
              <Button
                title="Directions"
                variant="secondary"
                size="sm"
                style={styles.flexBtn}
                onPress={() => openDirections(detailTarget.pickup_address)}
              />
              <Button
                title="Call Dispatch"
                variant="outline"
                size="sm"
                style={styles.flexBtn}
                onPress={() =>
                  Linking.openURL(`tel:${BRAND_CONFIG.supportPhone}`)
                }
              />
            </View>
          </>
        )}
      </ModalSheet>

      {/* Decline Reason Sheet */}
      <ModalSheet
        visible={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Decline Trip Assignment"
        subtitle={rejectTarget?.booking_code}
      >
        {[
          "Too far from current zone",
          "Shift ending soon",
          "Vehicle transmission mismatch"
        ].map((reason) => (
          <Button
            key={reason}
            title={reason}
            variant="outline"
            onPress={async () => {
              if (rejectTarget) {
                await declineTrip(rejectTarget, reason);
              }
              setRejectTarget(null);
            }}
          />
        ))}
      </ModalSheet>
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
    paddingBottom: 108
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
    flexBasis: 100
  }
});
