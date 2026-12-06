import React, { useMemo } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  useWindowDimensions
} from "react-native";
import { BOOKING_STATUS_LABELS, BRAND_CONFIG } from "@drivepro/shared";
import { AppIcon } from "../components/ui/AppIcon";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { SectionCard } from "../components/ui/SectionCard";
import { SegmentedTabs, type SubTabOption } from "../components/ui/SegmentedTabs";
import { useDriverApp } from "../context/DriverAppContext";
import { PUNE_SERVICE_ZONES } from "../data/driverCatalog";
import { theme, typography } from "../theme/tokens";
import type { HomeSubTab } from "../types/driverApp";

export function HomeScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 840;

  const {
    userId,
    setBrowsingGuest,
    homeSubTab,
    setHomeSubTab,
    setActiveTab,
    setBookingsSubTab,
    setProfileSubTab,
    driverProfile,
    isOnline,
    toggleOnline,
    preferredZones,
    togglePreferredZone,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    availableTrips,
    myAcceptedTrips,
    acceptTrip,
    declineTrip,
    selectBooking,
    earningsSummary,
    loadingSync,
    syncError,
    refreshLiveData
  } = useDriverApp();

  const subTabs: Array<SubTabOption<HomeSubTab>> = useMemo(
    () => [
      { key: "dashboard", label: "Dashboard", icon: "speedometer-outline" },
      { key: "zones", label: "Service Zones", icon: "map-outline" },
      {
        key: "alerts",
        label: "Alerts",
        icon: "notifications-outline",
        badgeCount: unreadCount
      }
    ],
    [unreadCount]
  );

  const isApproved = driverProfile?.approval_status === "approved";
  const activeTrip = myAcceptedTrips[0] ?? null;

  return (
    <View style={styles.root}>
      <View style={styles.topHeader}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={typography.title}>{BRAND_CONFIG.appName} Driver</Text>
            <Text style={typography.caption}>
              {BRAND_CONFIG.defaultCity} Dispatch ·{" "}
              {!userId ? "Not Signed In" : isOnline ? "Online" : "Offline"}
            </Text>
          </View>
          {!userId && (
            <Button
              title="Sign In"
              variant="secondary"
              size="sm"
              onPress={() => setBrowsingGuest(false)}
            />
          )}
        </View>
      </View>

      {!isWide && (
        <SegmentedTabs
          options={subTabs}
          activeKey={homeSubTab}
          onChange={setHomeSubTab}
        />
      )}

      {homeSubTab === "dashboard" && (
        <ScrollView
          contentContainerStyle={styles.scrollBody}
          refreshControl={
            <RefreshControl refreshing={loadingSync} onRefresh={refreshLiveData} />
          }
        >
          {syncError && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText} selectable>
                {syncError}
              </Text>
            </View>
          )}

          <View style={isWide ? styles.wideGrid : styles.stack}>
            {/* Left / Top Column */}
            <View style={isWide ? styles.wideCol : styles.stack}>
              <SectionCard tone={isOnline ? "dark" : "default"}>
                <View style={styles.rowBetween}>
                  <View style={styles.flex1}>
                    <Badge
                      label={
                        !userId
                          ? "SIGN IN REQUIRED"
                          : isOnline
                          ? "ONLINE · READY FOR TRIPS"
                          : "OFFLINE"
                      }
                      tone={!userId ? "neutral" : isOnline ? "accent" : "warning"}
                    />
                    <Text
                      style={[
                        styles.dutyHeading,
                        !isOnline && { color: theme.colors.textPrimary }
                      ]}
                    >
                      {!userId
                        ? "Sign in to go online"
                        : isOnline
                        ? "Receiving Pune Dispatch"
                        : "Go Online to Receive Trips"}
                    </Text>
                    <Text
                      style={[
                        styles.dutySub,
                        !isOnline && { color: theme.colors.textSecondary }
                      ]}
                    >
                      {!userId
                        ? "Live trips, KYC status, and earnings appear after sign in."
                        : isApproved
                        ? "KYC verified. Toggle duty status anytime."
                        : `KYC status: ${
                            driverProfile?.approval_status ?? "pending"
                          }. Operations approval is needed to go online.`}
                    </Text>
                  </View>
                  <Switch
                    value={isOnline}
                    onValueChange={toggleOnline}
                    disabled={!userId || !isApproved || loadingSync}
                  />
                </View>

                {userId && !isApproved && (
                  <Button
                    title="Open KYC & Documents"
                    variant="outline"
                    size="sm"
                    onPress={() => {
                      setActiveTab("profile");
                      setProfileSubTab("kyc");
                    }}
                  />
                )}
              </SectionCard>

              <SectionCard>
                <View style={styles.rowBetween}>
                  <Text style={typography.sectionTitle}>Today&apos;s Summary</Text>
                  <Pressable onPress={() => setActiveTab("earnings")}>
                    <Text style={styles.linkText}>View Earnings</Text>
                  </Pressable>
                </View>
                <View style={styles.statsRow}>
                  <View style={styles.statBox}>
                    <Text style={typography.caption}>Completed Today</Text>
                    <Text style={typography.monoStat}>
                      {earningsSummary.todayTripsCount}
                    </Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={typography.caption}>Earned Today</Text>
                    <Text style={typography.monoStat}>
                      {BRAND_CONFIG.currencySymbol}
                      {earningsSummary.todayEarnedInr}
                    </Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={typography.caption}>Total Completed</Text>
                    <Text style={typography.monoStat}>
                      {earningsSummary.completedCount}
                    </Text>
                  </View>
                </View>
              </SectionCard>
            </View>

            {/* Right / Bottom Column */}
            <View style={isWide ? styles.wideCol : styles.stack}>
              {activeTrip && (
                <SectionCard tone="warm">
                  <View style={styles.rowBetween}>
                    <Badge
                      label={
                        activeTrip.service_type === "showroom_delivery"
                          ? "Showroom Delivery"
                          : "Driver for My Car"
                      }
                      tone={
                        activeTrip.service_type === "showroom_delivery"
                          ? "secondary"
                          : "accent"
                      }
                    />
                    <Text style={typography.label}>{activeTrip.booking_code}</Text>
                  </View>
                  <Text style={typography.headline}>
                    Active: {BOOKING_STATUS_LABELS[activeTrip.status]}
                  </Text>
                  <Text style={typography.body} numberOfLines={2}>
                    {activeTrip.pickup_address} → {activeTrip.destination_address}
                  </Text>
                  <Button
                    title="Open Active Trip"
                    variant="accent"
                    icon="navigate-circle"
                    onPress={() => selectBooking(activeTrip, "active")}
                  />
                </SectionCard>
              )}

              <SectionCard>
                <View style={styles.rowBetween}>
                  <Text style={typography.sectionTitle}>
                    Available Trips ({availableTrips.length})
                  </Text>
                  <Pressable
                    onPress={() => {
                      setActiveTab("bookings");
                      setBookingsSubTab("available");
                    }}
                  >
                    <Text style={styles.linkText}>Open Trips</Text>
                  </Pressable>
                </View>

                {!userId ? (
                  <View style={styles.emptyBox}>
                    <Text style={typography.body}>
                      Sign in with your registered driver mobile number to see
                      assigned and available trips.
                    </Text>
                    <Button
                      title="Go to Sign In"
                      variant="primary"
                      size="sm"
                      onPress={() => setBrowsingGuest(false)}
                    />
                  </View>
                ) : availableTrips.length === 0 ? (
                  <View style={styles.emptyBox}>
                    <Text style={typography.body}>
                      No assigned trips waiting right now. Pull to refresh or
                      check again shortly.
                    </Text>
                    <Button
                      title="Refresh Dispatch"
                      variant="outline"
                      size="sm"
                      loading={loadingSync}
                      onPress={refreshLiveData}
                    />
                  </View>
                ) : (
                  availableTrips.map((trip) => {
                    const isShowroom = trip.service_type === "showroom_delivery";
                    return (
                      <View key={trip.id} style={styles.tripTile}>
                        <View style={styles.rowBetween}>
                          <Badge
                            label={
                              isShowroom
                                ? "Showroom Delivery"
                                : "Driver for My Car"
                            }
                            tone={isShowroom ? "secondary" : "accent"}
                          />
                          <Text style={styles.fareText}>
                            {BRAND_CONFIG.currencySymbol}
                            {trip.estimated_fare_inr}
                          </Text>
                        </View>
                        <Text style={typography.label}>{trip.booking_code}</Text>
                        <Text style={typography.caption} numberOfLines={2}>
                          Pickup: {trip.pickup_address}
                        </Text>
                        <Text style={typography.caption} numberOfLines={2}>
                          Drop: {trip.destination_address}
                        </Text>
                        <View style={styles.rowGap}>
                          <Button
                            title="Decline"
                            variant="outline"
                            size="sm"
                            style={styles.flex1}
                            onPress={() =>
                              declineTrip(trip, "Declined by driver from Home")
                            }
                          />
                          <Button
                            title="Accept Trip"
                            variant="accent"
                            size="sm"
                            style={styles.flex1}
                            onPress={() => acceptTrip(trip, true)}
                          />
                        </View>
                      </View>
                    );
                  })
                )}
              </SectionCard>
            </View>
          </View>
        </ScrollView>
      )}

      {homeSubTab === "zones" && (
        <ScrollView contentContainerStyle={styles.scrollBody}>
          <SectionCard tone="muted">
            <Text style={typography.sectionTitle}>
              {BRAND_CONFIG.defaultCity} Service Zones
            </Text>
            <Text style={typography.body}>
              Select your preferred operating areas in {BRAND_CONFIG.defaultCity}.
            </Text>
          </SectionCard>
          <View style={isWide ? styles.wideTwoColWrap : styles.stack}>
            {PUNE_SERVICE_ZONES.map((zone) => {
              const selected = preferredZones.includes(zone);
              return (
                <Pressable
                  key={zone}
                  onPress={() => togglePreferredZone(zone)}
                  style={isWide ? styles.wideCardHalf : undefined}
                >
                  <SectionCard tone={selected ? "warm" : "default"}>
                    <View style={styles.rowBetween}>
                      <Text style={typography.headline}>{zone}</Text>
                      <AppIcon
                        name={selected ? "checkmark-circle" : "ellipse-outline"}
                        size={22}
                        color={
                          selected
                            ? theme.colors.accent
                            : theme.colors.textSecondary
                        }
                      />
                    </View>
                  </SectionCard>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      )}

      {homeSubTab === "alerts" && (
        <ScrollView contentContainerStyle={styles.scrollBody}>
          {notifications.length === 0 ? (
            <SectionCard tone="muted">
              <Text style={typography.sectionTitle}>No alerts yet</Text>
              <Text style={typography.body}>
                Trip updates and account notifications will appear here.
              </Text>
            </SectionCard>
          ) : (
            <>
              {unreadCount > 0 && (
                <Pressable onPress={markAllNotificationsRead}>
                  <Text style={styles.linkText}>Mark all read</Text>
                </Pressable>
              )}
              {notifications.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => markNotificationRead(item.id)}
                >
                  <SectionCard tone={item.read ? "default" : "warm"}>
                    <View style={styles.rowBetween}>
                      <Badge label={item.category.toUpperCase()} tone="secondary" />
                      <Text style={typography.caption}>{item.timestamp}</Text>
                    </View>
                    <Text style={typography.headline}>{item.title}</Text>
                    <Text style={typography.body}>{item.body}</Text>
                  </SectionCard>
                </Pressable>
              ))}
            </>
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
  stack: { gap: theme.spacing.md },
  wideGrid: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.spacing.lg
  },
  wideCol: {
    flex: 1,
    gap: theme.spacing.md
  },
  wideTwoColWrap: {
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
  rowGap: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    marginTop: 4
  },
  flex1: { flex: 1 },
  dutyHeading: {
    fontSize: 19,
    fontWeight: "700",
    color: theme.colors.onDark,
    marginTop: 6
  },
  dutySub: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.onDarkMuted,
    marginTop: 2
  },
  linkText: {
    fontSize: 13,
    fontWeight: "700",
    color: theme.colors.secondary
  },
  statsRow: {
    flexDirection: "row",
    gap: theme.spacing.sm
  },
  statBox: {
    flex: 1,
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: 2
  },
  emptyBox: {
    gap: theme.spacing.sm
  },
  tripTile: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: 5
  },
  fareText: {
    fontSize: 16,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    color: theme.colors.accent
  },
  errorBox: {
    backgroundColor: theme.colors.dangerSoft,
    padding: 12,
    borderRadius: theme.radius.md
  },
  errorText: {
    color: theme.colors.danger,
    fontSize: 13
  }
});
