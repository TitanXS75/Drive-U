import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View
} from "react-native";
import {
  BOOKING_STATUS_LABELS,
  BRAND_CONFIG,
  type Booking
} from "@drivepro/shared";
import { supabase } from "../lib/supabase";
import { theme } from "../theme/tokens";

interface BookingsScreenProps {
  userId: string | null;
  onRequireLogin: () => void;
}

export function BookingsScreen({
  userId,
  onRequireLogin
}: BookingsScreenProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from("bookings")
        .select("*")
        .eq("customer_id", userId)
        .order("created_at", { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setBookings((data as Booking[]) ?? []);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load bookings."
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  if (!userId) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.stateTitle}>Sign in to view your bookings</Text>
        <Text style={styles.stateBody}>
          Your active requests, assigned driver details, and showroom handover
          photos appear here once signed in.
        </Text>
        <Pressable style={styles.primaryBtn} onPress={onRequireLogin}>
          <Text style={styles.primaryBtnText}>Go to Sign In</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>Your Bookings</Text>
        <Text style={styles.subheading}>
          Live milestones and handover records
        </Text>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {loading && bookings.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={loadBookings} />
          }
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.stateTitle}>No bookings yet</Text>
              <Text style={styles.stateBody}>
                Submit a Driver for My Car or Showroom Delivery request from the
                Home tab.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.bookingCard}>
              <View style={styles.cardTop}>
                <Text style={styles.code}>{item.booking_code}</Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>
                    {BOOKING_STATUS_LABELS[item.status]}
                  </Text>
                </View>
              </View>

              <Text style={styles.serviceLabel}>
                {item.service_type === "showroom_delivery"
                  ? "Showroom Delivery"
                  : "Driver for My Car"}
              </Text>

              <Text style={styles.routeText} numberOfLines={2}>
                From: {item.pickup_address}
              </Text>
              <Text style={styles.routeText} numberOfLines={2}>
                To: {item.destination_address}
              </Text>

              <View style={styles.cardFooter}>
                <Text style={styles.fareText}>
                  {BRAND_CONFIG.currencySymbol}
                  {item.final_fare_inr ?? item.estimated_fare_inr}
                </Text>
                <Text style={styles.paymentText}>
                  {item.payment_status === "paid" ? "Paid" : "Unpaid"}
                </Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.xl,
    gap: theme.spacing.md
  },
  header: {
    gap: 4
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: theme.colors.primary
  },
  subheading: {
    fontSize: 13.5,
    color: theme.colors.textSecondary
  },
  listContent: {
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxl
  },
  bookingCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    gap: 6
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8
  },
  code: {
    fontSize: 13,
    fontWeight: "700",
    color: theme.colors.primary
  },
  statusBadge: {
    backgroundColor: theme.colors.secondarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.sm
  },
  statusText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: theme.colors.secondary
  },
  serviceLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginTop: 2
  },
  routeText: {
    fontSize: 13.5,
    color: theme.colors.textSecondary
  },
  cardFooter: {
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    flexDirection: "row",
    justifyContent: "space-between"
  },
  fareText: {
    fontSize: 15,
    fontWeight: "700",
    color: theme.colors.primary
  },
  paymentText: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  centerState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: theme.spacing.xxl,
    gap: theme.spacing.md
  },
  emptyCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
    gap: 6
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
  errorText: {
    color: theme.colors.danger,
    fontSize: 13
  }
});
