import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import {
  ALLOWED_TRANSITIONS,
  BOOKING_STATUS_LABELS,
  BRAND_CONFIG,
  isValidBookingTransition,
  type Booking,
  type BookingStatus
} from "@drivepro/shared";
import { supabase } from "../lib/supabase";
import { theme } from "../theme/tokens";

interface ActiveJobScreenProps {
  userId: string | null;
  booking: Booking | null;
  onUpdated: (next: Booking) => void;
  onGoToJobs: () => void;
}

export function ActiveJobScreen({
  userId,
  booking,
  onUpdated,
  onGoToJobs
}: ActiveJobScreenProps) {
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const driverNextActions = useMemo(() => {
    if (!booking) return [];
    return ALLOWED_TRANSITIONS[booking.status].filter(
      (rule) =>
        rule.allowedRoles.includes("driver") &&
        (!rule.serviceTypes || rule.serviceTypes.includes(booking.service_type))
    );
  }, [booking]);

  async function handleTransition(nextStatus: BookingStatus) {
    if (!booking || !userId) return;
    if (
      !isValidBookingTransition({
        from: booking.status,
        to: nextStatus,
        role: "driver",
        serviceType: booking.service_type
      })
    ) {
      setError("This status transition is not allowed.");
      return;
    }

    setUpdating(true);
    setError(null);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke(
        "booking-transition",
        {
          body: { bookingId: booking.id, nextStatus }
        }
      );

      if (invokeError) {
        setError(invokeError.message);
      } else if (data?.booking) {
        onUpdated(data.booking as Booking);
      } else {
        onUpdated({ ...booking, status: nextStatus });
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update job status."
      );
    } finally {
      setUpdating(false);
    }
  }

  if (!booking) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.stateTitle}>No active job selected</Text>
        <Text style={styles.stateBody}>
          Select an assigned trip or showroom delivery from the Jobs tab to
          update milestones.
        </Text>
        <Pressable style={styles.primaryBtn} onPress={onGoToJobs}>
          <Text style={styles.primaryBtnText}>View Assigned Jobs</Text>
        </Pressable>
      </View>
    );
  }

  const isShowroom = booking.service_type === "showroom_delivery";

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.code}>{booking.booking_code}</Text>
        <Text style={styles.heading}>
          {isShowroom ? "Showroom Delivery" : "Driver for My Car"}
        </Text>
        <Text style={styles.statusText}>
          Current: {BOOKING_STATUS_LABELS[booking.status]}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Route &amp; Fare</Text>
        <Text style={styles.rowText}>Pickup: {booking.pickup_address}</Text>
        <Text style={styles.rowText}>Drop: {booking.destination_address}</Text>
        <Text style={styles.rowText}>
          Estimated Fare: {BRAND_CONFIG.currencySymbol}
          {booking.estimated_fare_inr}
        </Text>
      </View>

      {isShowroom ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Showroom Delivery Checklist</Text>
          <Text style={styles.rowText}>
            Showroom: {booking.showroom_name ?? "Not specified"}
          </Text>
          <Text style={styles.rowText}>
            Vehicle: {booking.vehicle_make ?? ""} {booking.vehicle_model ?? ""}{" "}
            ({booking.vehicle_transmission ?? "standard"})
          </Text>
          <Text style={styles.noticeText}>
            Mandatory collection photos at dealership and delivery photos +
            handover notes at destination are required.
          </Text>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Personal Car Checklist</Text>
          <Text style={styles.rowText}>
            Trip Type: {booking.trip_type === "round_trip" ? "Round Trip" : "One-Way"}
          </Text>
          <Text style={styles.rowText}>
            Customer Notes: {booking.customer_notes ?? "None"}
          </Text>
        </View>
      )}

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.actions}>
        {driverNextActions.map((rule) => (
          <Pressable
            key={rule.next}
            style={[
              styles.actionBtn,
              rule.next === "request_submitted" && styles.rejectBtn,
              updating && styles.btnDisabled
            ]}
            disabled={updating}
            onPress={() => handleTransition(rule.next)}
          >
            {updating ? (
              <ActivityIndicator color={theme.colors.onDark} />
            ) : (
              <Text style={styles.actionBtnText}>
                {rule.next === "request_submitted"
                  ? "Decline Assignment"
                  : `Mark: ${BOOKING_STATUS_LABELS[rule.next]}`}
              </Text>
            )}
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.xl,
    gap: theme.spacing.lg
  },
  header: { gap: 4 },
  code: {
    fontSize: 12.5,
    fontWeight: "700",
    color: theme.colors.secondary
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: theme.colors.primary
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.accent
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
    gap: 8
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.primary
  },
  rowText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.textSecondary
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 19,
    color: theme.colors.warning,
    marginTop: 4
  },
  actions: {
    gap: theme.spacing.sm
  },
  actionBtn: {
    backgroundColor: theme.colors.accent,
    paddingVertical: 14,
    borderRadius: theme.radius.md,
    alignItems: "center"
  },
  rejectBtn: {
    backgroundColor: theme.colors.danger
  },
  btnDisabled: { opacity: 0.6 },
  actionBtnText: {
    color: theme.colors.onDark,
    fontSize: 15,
    fontWeight: "700"
  },
  centerState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: theme.spacing.xxl,
    gap: theme.spacing.md
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: theme.colors.primary
  },
  stateBody: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.textSecondary,
    textAlign: "center"
  },
  primaryBtn: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: theme.radius.md
  },
  primaryBtnText: {
    color: theme.colors.onDark,
    fontWeight: "700",
    fontSize: 14
  },
  errorBox: {
    backgroundColor: theme.colors.dangerSoft,
    padding: 10,
    borderRadius: theme.radius.sm
  },
  errorText: { color: theme.colors.danger, fontSize: 13 }
});
