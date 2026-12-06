import React, { useMemo } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions
} from "react-native";
import { BRAND_CONFIG } from "@drivepro/shared";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { SectionCard } from "../components/ui/SectionCard";
import { SegmentedTabs, type SubTabOption } from "../components/ui/SegmentedTabs";
import { useDriverApp } from "../context/DriverAppContext";
import { theme, typography } from "../theme/tokens";
import type { EarningsSubTab } from "../types/driverApp";

export function EarningsScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 840;

  const {
    userId,
    setBrowsingGuest,
    earningsSubTab,
    setEarningsSubTab,
    earningsSummary,
    historyJobs,
    driverProfile,
    loadingSync,
    refreshLiveData
  } = useDriverApp();

  const subTabs: Array<SubTabOption<EarningsSubTab>> = useMemo(
    () => [
      { key: "overview", label: "Overview", icon: "wallet-outline" },
      { key: "settlements", label: "Settlements", icon: "receipt-outline" },
      { key: "score", label: "Approval & Metrics", icon: "ribbon-outline" }
    ],
    []
  );

  const completedTrips = useMemo(
    () => historyJobs.filter((b) => b.status === "trip_completed"),
    [historyJobs]
  );

  return (
    <View style={styles.root}>
      <View style={styles.topHeader}>
        <Text style={typography.title}>Earnings</Text>
        <Text style={typography.caption}>
          Completed trip totals &amp; Cash/UPI settlement records
        </Text>
      </View>

      {!isWide && (
        <SegmentedTabs
          options={subTabs}
          activeKey={earningsSubTab}
          onChange={setEarningsSubTab}
        />
      )}

      {!userId ? (
        <View style={styles.emptyWrap}>
          <SectionCard tone="muted">
            <Text style={typography.sectionTitle}>Sign in to view earnings</Text>
            <Text style={typography.body}>
              Your completed trips, total earnings, and Cash/UPI settlement
              status appear here once signed in.
            </Text>
            <Button
              title="Go to Sign In"
              variant="primary"
              onPress={() => setBrowsingGuest(false)}
            />
          </SectionCard>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollBody}
          refreshControl={
            <RefreshControl refreshing={loadingSync} onRefresh={refreshLiveData} />
          }
        >
          {earningsSubTab === "overview" && (
            <>
              <SectionCard tone="dark">
                <View style={styles.rowBetween}>
                  <Text style={styles.darkMuted}>Total Completed Fares</Text>
                  <Badge
                    label={`${earningsSummary.completedCount} Trips`}
                    tone="accent"
                  />
                </View>
                <Text style={styles.heroAmount}>
                  {BRAND_CONFIG.currencySymbol}
                  {earningsSummary.totalEarnedInr.toLocaleString("en-IN")}
                </Text>
                <Text style={styles.darkMuted}>
                  Pending settlement: {BRAND_CONFIG.currencySymbol}
                  {earningsSummary.pendingSettlementInr.toLocaleString("en-IN")}
                </Text>
              </SectionCard>

              <View style={isWide ? styles.wideRow : styles.statsRow}>
                <SectionCard style={styles.statCard}>
                  <Text style={typography.caption}>Earned Today</Text>
                  <Text style={typography.monoStat}>
                    {BRAND_CONFIG.currencySymbol}
                    {earningsSummary.todayEarnedInr}
                  </Text>
                  <Text style={typography.caption}>
                    {earningsSummary.todayTripsCount} trips today
                  </Text>
                </SectionCard>

                <SectionCard style={styles.statCard}>
                  <Text style={typography.caption}>Paid Settlements</Text>
                  <Text style={typography.monoStat}>
                    {earningsSummary.paidCount}
                  </Text>
                  <Text style={typography.caption}>
                    {earningsSummary.unpaidCount} unpaid
                  </Text>
                </SectionCard>
              </View>
            </>
          )}

          {earningsSubTab === "settlements" && (
            <>
              {completedTrips.length === 0 ? (
                <SectionCard tone="muted">
                  <Text style={typography.sectionTitle}>
                    No completed trips yet
                  </Text>
                  <Text style={typography.body}>
                    Completed trips and showroom deliveries will appear here
                    with Cash/UPI settlement status.
                  </Text>
                </SectionCard>
              ) : (
                completedTrips.map((item) => (
                  <SectionCard key={item.id}>
                    <View style={styles.rowBetween}>
                      <Text style={typography.label}>{item.booking_code}</Text>
                      <Text style={styles.amountText}>
                        {BRAND_CONFIG.currencySymbol}
                        {item.final_fare_inr ?? item.estimated_fare_inr}
                      </Text>
                    </View>
                    <Text style={typography.body} numberOfLines={2}>
                      {item.pickup_address} → {item.destination_address}
                    </Text>
                    <Badge
                      label={
                        item.payment_status === "paid"
                          ? `Paid${
                              item.payment_method
                                ? ` (${item.payment_method.toUpperCase()})`
                                : ""
                            }`
                          : "Unpaid"
                      }
                      tone={item.payment_status === "paid" ? "accent" : "warning"}
                    />
                  </SectionCard>
                ))
              )}
            </>
          )}

          {earningsSubTab === "score" && (
            <SectionCard>
              <Text style={typography.sectionTitle}>
                Driver Approval &amp; Activity
              </Text>
              <View style={styles.rowBetween}>
                <Text style={typography.body}>KYC Approval Status</Text>
                <Badge
                  label={(
                    driverProfile?.approval_status ?? "pending"
                  ).toUpperCase()}
                  tone={
                    driverProfile?.approval_status === "approved"
                      ? "accent"
                      : "warning"
                  }
                />
              </View>
              <View style={styles.rowBetween}>
                <Text style={typography.body}>Experience</Text>
                <Text style={typography.label}>
                  {driverProfile?.experience_years ?? 0} years
                </Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={typography.body}>Transmission Skills</Text>
                <Text style={typography.label}>
                  {driverProfile?.transmission_skills?.join(", ") || "Not set"}
                </Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={typography.body}>Completed Trips</Text>
                <Text style={typography.label}>
                  {earningsSummary.completedCount}
                </Text>
              </View>
            </SectionCard>
          )}
        </ScrollView>
      )}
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
  scrollBody: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: 108
  },
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    padding: theme.spacing.xl
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: theme.spacing.sm
  },
  darkMuted: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.onDarkMuted
  },
  heroAmount: {
    fontSize: 32,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    color: theme.colors.onDark
  },
  statsRow: {
    flexDirection: "row",
    gap: theme.spacing.md
  },
  wideRow: {
    flexDirection: "row",
    gap: theme.spacing.md
  },
  statCard: {
    flex: 1
  },
  amountText: {
    fontSize: 16,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    color: theme.colors.accent
  }
});
