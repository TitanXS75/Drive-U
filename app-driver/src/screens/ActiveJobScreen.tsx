import React, { useMemo, useState } from "react";
import {
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions
} from "react-native";
import {
  ALLOWED_TRANSITIONS,
  BOOKING_STATUS_LABELS,
  BRAND_CONFIG,
  type BookingStatus
} from "@drivepro/shared";
import { AppIcon } from "../components/ui/AppIcon";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { ModalSheet } from "../components/ui/ModalSheet";
import { SectionCard } from "../components/ui/SectionCard";
import { SegmentedTabs, type SubTabOption } from "../components/ui/SegmentedTabs";
import { useDriverApp } from "../context/DriverAppContext";
import { theme, typography } from "../theme/tokens";
import type { ActiveSubTab } from "../types/driverApp";

export function ActiveJobScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 840;

  const {
    activeSubTab,
    setActiveSubTab,
    myAcceptedTrips,
    selectedBooking,
    selectBooking,
    setActiveTab,
    advanceBookingStatus,
    showroomChecklist,
    personalChecklist,
    toggleChecklistItem
  } = useDriverApp();

  const [updating, setUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);

  const subTabs: Array<SubTabOption<ActiveSubTab>> = useMemo(
    () => [
      { key: "live", label: "Live Milestones", icon: "navigate-outline" },
      { key: "checklists", label: "Checklists", icon: "checkbox-outline" },
      { key: "summary", label: "Trip Summary", icon: "receipt-outline" }
    ],
    []
  );

  const booking = selectedBooking ?? myAcceptedTrips[0] ?? null;

  const nextRules = useMemo(() => {
    if (!booking) return [];
    return ALLOWED_TRANSITIONS[booking.status].filter(
      (rule) =>
        rule.allowedRoles.includes("driver") &&
        (!rule.serviceTypes || rule.serviceTypes.includes(booking.service_type))
    );
  }, [booking]);

  const milestoneSequence: BookingStatus[] = useMemo(() => {
    if (!booking) return [];
    if (booking.service_type === "showroom_delivery") {
      return [
        "driver_assigned",
        "driver_accepted",
        "driver_on_the_way",
        "driver_arrived",
        "vehicle_collected",
        "trip_started",
        "trip_completed"
      ];
    }
    return [
      "driver_assigned",
      "driver_accepted",
      "driver_on_the_way",
      "driver_arrived",
      "trip_started",
      "trip_completed"
    ];
  }, [booking]);

  async function handleTransition(nextStatus: BookingStatus, note?: string) {
    if (!booking) return;
    setUpdating(true);
    setActionError(null);
    const err = await advanceBookingStatus(booking, nextStatus, note);
    if (err) setActionError(err);
    setUpdating(false);
  }

  function openMaps(address: string) {
    const q = encodeURIComponent(address);
    const url =
      Platform.OS === "ios"
        ? `http://maps.apple.com/?daddr=${q}`
        : `https://www.google.com/maps/dir/?api=1&destination=${q}`;
    Linking.openURL(url).catch(() => {});
  }

  if (!booking) {
    return (
      <View style={styles.root}>
        <View style={styles.topHeader}>
          <Text style={typography.title}>Active Trip</Text>
          <Text style={typography.caption}>
            Live milestones, vehicle checklists &amp; completion summary
          </Text>
        </View>
        <View style={styles.emptyWrap}>
          <SectionCard tone="muted">
            <AppIcon
              name="car-sport-outline"
              size={34}
              color={theme.colors.primary}
            />
            <Text style={typography.sectionTitle}>No active trip selected</Text>
            <Text style={typography.body}>
              Accept an assigned trip from the Trips tab or Home dashboard to
              track milestones here.
            </Text>
            <Button
              title="Open Trips"
              variant="primary"
              onPress={() => setActiveTab("bookings")}
            />
          </SectionCard>
        </View>
      </View>
    );
  }

  const isShowroom = booking.service_type === "showroom_delivery";
  const currentIdx = milestoneSequence.indexOf(booking.status);

  return (
    <View style={styles.root}>
      <View style={styles.topHeader}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={typography.title}>{booking.booking_code}</Text>
            <Text style={typography.caption}>
              {isShowroom ? "Showroom Delivery" : "Driver for My Car"} ·{" "}
              {BOOKING_STATUS_LABELS[booking.status]}
            </Text>
          </View>
          <Badge
            label={isShowroom ? "Showroom" : "Personal Car"}
            tone={isShowroom ? "secondary" : "accent"}
          />
        </View>

        {myAcceptedTrips.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.switcherRow}
          >
            {myAcceptedTrips.map((job) => {
              const active = job.id === booking.id;
              return (
                <Pressable
                  key={job.id}
                  onPress={() => selectBooking(job)}
                  style={[styles.switchChip, active && styles.switchChipActive]}
                >
                  <Text
                    style={[
                      styles.switchText,
                      active && styles.switchTextActive
                    ]}
                  >
                    {job.booking_code}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      {!isWide && (
        <SegmentedTabs
          options={subTabs}
          activeKey={activeSubTab}
          onChange={setActiveSubTab}
        />
      )}

      {activeSubTab === "live" && (
        <ScrollView contentContainerStyle={styles.scrollBody}>
          <View style={isWide ? styles.wideGrid : styles.stack}>
            <View style={isWide ? styles.wideCol : styles.stack}>
              <SectionCard>
                <View style={styles.rowBetween}>
                  <Text style={typography.sectionTitle}>Route &amp; Details</Text>
                  <Text style={styles.fareStat}>
                    {BRAND_CONFIG.currencySymbol}
                    {booking.estimated_fare_inr}
                  </Text>
                </View>
                <View style={styles.routeBlock}>
                  <Text style={styles.routeLine}>
                    Pickup: {booking.pickup_address}
                  </Text>
                  <Text style={styles.routeLine}>
                    Drop: {booking.destination_address}
                  </Text>
                </View>
                {booking.vehicle_make && (
                  <Text style={typography.caption}>
                    {booking.vehicle_make} {booking.vehicle_model ?? ""} (
                    {booking.vehicle_transmission ?? "Standard"})
                  </Text>
                )}
                {booking.customer_notes && (
                  <Text style={styles.noteText}>
                    Notes: {booking.customer_notes}
                  </Text>
                )}
                <View style={styles.rowGap}>
                  <Button
                    title="Navigate"
                    variant="secondary"
                    size="sm"
                    icon="navigate"
                    style={styles.flex1}
                    onPress={() =>
                      openMaps(
                        booking.status === "trip_started"
                          ? booking.destination_address
                          : booking.pickup_address
                      )
                    }
                  />
                  <Button
                    title="Call Dispatch"
                    variant="outline"
                    size="sm"
                    icon="call"
                    style={styles.flex1}
                    onPress={() =>
                      Linking.openURL(`tel:${BRAND_CONFIG.supportPhone}`)
                    }
                  />
                </View>
              </SectionCard>
            </View>

            <View style={isWide ? styles.wideCol : styles.stack}>
              <SectionCard>
                <Text style={typography.sectionTitle}>Trip Milestones</Text>
                <View style={styles.stepperList}>
                  {milestoneSequence.map((st, idx) => {
                    const done =
                      currentIdx > idx || booking.status === "trip_completed";
                    const current = currentIdx === idx;
                    return (
                      <View key={st} style={styles.stepRow}>
                        <View
                          style={[
                            styles.stepCircle,
                            done && styles.stepCircleDone,
                            current && styles.stepCircleCurrent
                          ]}
                        >
                          <AppIcon
                            name={
                              done
                                ? "checkmark"
                                : current
                                ? "radio-button-on"
                                : "ellipse-outline"
                            }
                            size={14}
                            color={
                              done || current
                                ? theme.colors.onDark
                                : theme.colors.textMuted
                            }
                          />
                        </View>
                        <Text
                          style={[
                            styles.stepLabel,
                            current && styles.stepLabelCurrent,
                            done && styles.stepLabelDone
                          ]}
                        >
                          {BOOKING_STATUS_LABELS[st]}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </SectionCard>

              {actionError && (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText} selectable>
                    {actionError}
                  </Text>
                </View>
              )}

              <View style={styles.stack}>
                {nextRules.map((rule) => {
                  const isReject = rule.next === "request_submitted";
                  return (
                    <Button
                      key={rule.next}
                      title={
                        isReject
                          ? "Decline & Return to Queue"
                          : `Mark: ${BOOKING_STATUS_LABELS[rule.next]}`
                      }
                      variant={isReject ? "danger" : "accent"}
                      size="lg"
                      loading={updating}
                      onPress={() => {
                        if (isReject) setCancelOpen(true);
                        else handleTransition(rule.next);
                      }}
                    />
                  );
                })}
              </View>
            </View>
          </View>
        </ScrollView>
      )}

      {activeSubTab === "checklists" && (
        <ScrollView contentContainerStyle={styles.scrollBody}>
          {isShowroom ? (
            <SectionCard tone="warm">
              <Badge label="Showroom Delivery Checklist" tone="secondary" />
              <Text style={typography.sectionTitle}>
                Dealership Handover Checks
              </Text>
              <Text style={typography.body}>
                Verify these items at{" "}
                {booking.showroom_name ?? "the showroom"} before departing.
              </Text>
              {showroomChecklist.map((item) => (
                <Pressable
                  key={item.id}
                  style={styles.checkRow}
                  onPress={() => toggleChecklistItem("showroom_delivery", item.id)}
                >
                  <AppIcon
                    name={item.checked ? "checkbox" : "square-outline"}
                    size={22}
                    color={
                      item.checked
                        ? theme.colors.accent
                        : theme.colors.textSecondary
                    }
                  />
                  <Text style={styles.checkLabel}>{item.label}</Text>
                </Pressable>
              ))}
            </SectionCard>
          ) : (
            <SectionCard>
              <Badge label="Personal Car Checklist" tone="accent" />
              <Text style={typography.sectionTitle}>
                Customer Vehicle Inspection
              </Text>
              {personalChecklist.map((item) => (
                <Pressable
                  key={item.id}
                  style={styles.checkRow}
                  onPress={() => toggleChecklistItem("driver_for_my_car", item.id)}
                >
                  <AppIcon
                    name={item.checked ? "checkbox" : "square-outline"}
                    size={22}
                    color={
                      item.checked
                        ? theme.colors.accent
                        : theme.colors.textSecondary
                    }
                  />
                  <Text style={styles.checkLabel}>{item.label}</Text>
                </Pressable>
              ))}
            </SectionCard>
          )}
        </ScrollView>
      )}

      {activeSubTab === "summary" && (
        <ScrollView contentContainerStyle={styles.scrollBody}>
          <SectionCard>
            <View style={styles.rowBetween}>
              <Text style={typography.sectionTitle}>Trip Fare &amp; Settlement</Text>
              <Badge
                label={booking.payment_status.toUpperCase()}
                tone={booking.payment_status === "paid" ? "accent" : "warning"}
              />
            </View>
            <View style={styles.rowBetween}>
              <Text style={typography.body}>Estimated Fare</Text>
              <Text style={typography.label}>
                {BRAND_CONFIG.currencySymbol}
                {booking.estimated_fare_inr}
              </Text>
            </View>
            <View style={styles.rowBetween}>
              <Text style={typography.body}>Final Fare</Text>
              <Text style={styles.fareStat}>
                {booking.final_fare_inr
                  ? `${BRAND_CONFIG.currencySymbol}${booking.final_fare_inr}`
                  : "Pending completion"}
              </Text>
            </View>
            <View style={styles.rowBetween}>
              <Text style={typography.body}>Payment Method</Text>
              <Text style={typography.label}>
                {booking.payment_method
                  ? booking.payment_method.toUpperCase()
                  : "Not recorded"}
              </Text>
            </View>
            <Text style={typography.caption}>
              Handover Notes: {booking.handover_notes ?? "None recorded yet"}
            </Text>
          </SectionCard>
        </ScrollView>
      )}

      <ModalSheet
        visible={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Return Assignment to Queue"
        subtitle="Select reason for operations"
      >
        {[
          "Customer unreachable at pickup",
          "Showroom vehicle not ready",
          "Emergency / unable to proceed"
        ].map((reason) => (
          <Button
            key={reason}
            title={reason}
            variant="outline"
            onPress={async () => {
              setCancelOpen(false);
              await handleTransition("request_submitted", reason);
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
    paddingBottom: theme.spacing.xs,
    gap: theme.spacing.sm
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: theme.spacing.sm
  },
  rowGap: {
    flexDirection: "row",
    gap: theme.spacing.sm
  },
  flex1: { flex: 1 },
  switcherRow: { gap: theme.spacing.sm, paddingBottom: 4 },
  switchChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card
  },
  switchChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary
  },
  switchText: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  switchTextActive: { color: theme.colors.onDark },
  scrollBody: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: 108
  },
  stack: { gap: theme.spacing.md },
  wideGrid: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.spacing.lg
  },
  wideCol: { flex: 1, gap: theme.spacing.md },
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    padding: theme.spacing.xl
  },
  fareStat: {
    fontSize: 18,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    color: theme.colors.accent
  },
  routeBlock: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: 6
  },
  routeLine: {
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: "500",
    color: theme.colors.textPrimary
  },
  noteText: {
    fontSize: 12.5,
    color: theme.colors.warning,
    fontWeight: "600"
  },
  stepperList: { gap: 10 },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center"
  },
  stepCircleDone: { backgroundColor: theme.colors.accent },
  stepCircleCurrent: { backgroundColor: theme.colors.secondary },
  stepLabel: {
    fontSize: 13.5,
    color: theme.colors.textSecondary,
    fontWeight: "500"
  },
  stepLabelCurrent: { color: theme.colors.secondary, fontWeight: "700" },
  stepLabelDone: { color: theme.colors.textPrimary, fontWeight: "600" },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6
  },
  checkLabel: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 19,
    color: theme.colors.textPrimary
  },
  errorBox: {
    backgroundColor: theme.colors.dangerSoft,
    padding: 12,
    borderRadius: theme.radius.md
  },
  errorText: { color: theme.colors.danger, fontSize: 13 }
});
