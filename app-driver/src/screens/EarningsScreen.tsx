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
import { BRAND_CONFIG, type Booking } from "@drivepro/shared";
import { supabase } from "../lib/supabase";
import { theme } from "../theme/tokens";

interface EarningsScreenProps {
  userId: string | null;
  onRequireLogin: () => void;
}

export function EarningsScreen({
  userId,
  onRequireLogin
}: EarningsScreenProps) {
  const [completed, setCompleted] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCompleted = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from("bookings")
        .select("*")
        .eq("driver_id", userId)
        .eq("status", "trip_completed")
        .order("completed_at", { ascending: false });

      if (fetchError) setError(fetchError.message);
      else setCompleted((data as Booking[]) ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load completed trips."
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadCompleted();
  }, [loadCompleted]);

  if (!userId) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.stateTitle}>Sign in to view earnings</Text>
        <Text style={styles.stateBody}>
          Completed trips and Cash/UPI settlement records appear here once
          signed in.
        </Text>
        <Pressable style={styles.primaryBtn} onPress={onRequireLogin}>
          <Text style={styles.primaryBtnText}>Go to Driver Sign In</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>Completed Trips</Text>
        <Text style={styles.subheading}>
          Cash and UPI settlement records
        </Text>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {loading && completed.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          data={completed}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={loadCompleted} />
          }
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.stateTitle}>No completed trips yet</Text>
              <Text style={styles.stateBody}>
                Finished trips and showroom handovers will appear here.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.topRow}>
                <Text style={styles.code}>{item.booking_code}</Text>
                <Text style={styles.amount}>
                  {BRAND_CONFIG.currencySymbol}
                  {item.final_fare_inr ?? item.estimated_fare_inr}
                </Text>
              </View>
              <Text style={styles.routeText} numberOfLines={1}>
                {item.pickup_address} → {item.destination_address}
              </Text>
              <Text style={styles.metaText}>
                Settlement: {item.payment_status === "paid" ? "Paid" : "Unpaid"}
                {item.payment_method ? ` (${item.payment_method.toUpperCase()})` : ""}
              </Text>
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
  header: { gap: 4 },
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
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    gap: 6
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  code: {
    fontSize: 13,
    fontWeight: "700",
    color: theme.colors.primary
  },
  amount: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.accent
  },
  routeText: {
    fontSize: 13.5,
    color: theme.colors.textSecondary
  },
  metaText: {
    fontSize: 12.5,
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
  errorText: { color: theme.colors.danger, fontSize: 13 }
});
