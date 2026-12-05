import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Switch,
  Text,
  View
} from "react-native";
import {
  BOOKING_STATUS_LABELS,
  BRAND_CONFIG,
  type Booking,
  type DriverProfile
} from "@drivepro/shared";
import { supabase } from "../lib/supabase";
import { theme } from "../theme/tokens";

interface JobsScreenProps {
  userId: string | null;
  onOpenActiveJob: (booking: Booking) => void;
  onRequireLogin: () => void;
}

export function JobsScreen({
  userId,
  onOpenActiveJob,
  onRequireLogin
}: JobsScreenProps) {
  const [driverProfile, setDriverProfile] = useState<DriverProfile | null>(
    null
  );
  const [jobs, setJobs] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDriverState = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const [{ data: dp, error: dpError }, { data: bookingRows, error: bError }] =
        await Promise.all([
          supabase
            .from("driver_profiles")
            .select("*")
            .eq("id", userId)
            .maybeSingle(),
          supabase
            .from("bookings")
            .select("*")
            .eq("driver_id", userId)
            .neq("status", "trip_completed")
            .neq("status", "cancelled")
            .order("created_at", { ascending: false })
        ]);

      if (dpError) setError(dpError.message);
      else setDriverProfile((dp as DriverProfile | null) ?? null);

      if (bError) setError(bError.message);
      else setJobs((bookingRows as Booking[]) ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load driver status."
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadDriverState();
  }, [loadDriverState]);

  async function handleToggleOnline(nextValue: boolean) {
    if (!userId || driverProfile?.approval_status !== "approved") return;
    setDriverProfile((prev) => (prev ? { ...prev, is_online: nextValue } : prev));
    const { error: updateError } = await supabase
      .from("driver_profiles")
      .update({ is_online: nextValue })
      .eq("id", userId);
    if (updateError) {
      setError(updateError.message);
      loadDriverState();
    }
  }

  if (!userId) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.stateTitle}>Sign in to view assigned jobs</Text>
        <Text style={styles.stateBody}>
          Your KYC verification status, online toggle, and Pune dispatch queue
          appear here once signed in.
        </Text>
        <Pressable style={styles.primaryBtn} onPress={onRequireLogin}>
          <Text style={styles.primaryBtnText}>Go to Driver Sign In</Text>
        </Pressable>
      </View>
    );
  }

  const isApproved = driverProfile?.approval_status === "approved";

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>Driver Dispatch</Text>
        <Text style={styles.subheading}>
          {BRAND_CONFIG.defaultCity} Operations Queue
        </Text>
      </View>

      <View style={styles.kycCard}>
        <View style={styles.kycRow}>
          <View style={styles.kycTextGroup}>
            <Text style={styles.kycTitle}>
              KYC Status: {driverProfile?.approval_status ?? "Not submitted"}
            </Text>
            <Text style={styles.kycSub}>
              {isApproved
                ? "Verified by operations. You can toggle online availability."
                : "Operations must approve your driving licence and ID before going online."}
            </Text>
          </View>
          <Switch
            value={Boolean(driverProfile?.is_online)}
            onValueChange={handleToggleOnline}
            disabled={!isApproved || loading}
          />
        </View>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {loading && jobs.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={loadDriverState} />
          }
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.stateTitle}>No active assignments</Text>
              <Text style={styles.stateBody}>
                Assigned bookings from Pune operations will appear here.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              style={styles.jobCard}
              onPress={() => onOpenActiveJob(item)}
            >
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
                Pickup: {item.pickup_address}
              </Text>
              <Text style={styles.routeText} numberOfLines={2}>
                Drop: {item.destination_address}
              </Text>
              <Text style={styles.openHint}>Tap to manage job milestones</Text>
            </Pressable>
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
  kycCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg
  },
  kycRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md
  },
  kycTextGroup: { flex: 1, gap: 4 },
  kycTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: theme.colors.primary
  },
  kycSub: {
    fontSize: 12.5,
    lineHeight: 18,
    color: theme.colors.textSecondary
  },
  listContent: {
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxl
  },
  jobCard: {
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
    alignItems: "center"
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
    color: theme.colors.textPrimary
  },
  routeText: {
    fontSize: 13.5,
    color: theme.colors.textSecondary
  },
  openHint: {
    marginTop: 4,
    fontSize: 12.5,
    fontWeight: "600",
    color: theme.colors.accent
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
