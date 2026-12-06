import React, { useMemo } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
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
import { useClientApp } from "../context/ClientAppContext";
import {
  APP_LANGUAGE_OPTIONS,
  DRIVE_TRAVEL_MODES
} from "../data/clientCatalog";
import { theme, typography } from "../theme/tokens";
import type { HomeSubTab } from "../types/clientApp";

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
    setGarageSubTab,
    openProfileRoute,
    profile,
    appSettings,
    fareRules,
    loadingRules,
    activeBookings,
    loadBookingDetails,
    savedCars,
    savedAddresses,
    favouriteDrivers,
    openBookingRoute,
    applyBookingPrefill,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    loadingSync,
    refreshLiveData
  } = useClientApp();

  const subTabs: Array<SubTabOption<HomeSubTab>> = useMemo(
    () => [
      { key: "request", label: "Home", icon: "compass-outline" },
      { key: "fares", label: "Fare Guide", icon: "receipt-outline" },
      {
        key: "updates",
        label: "Trip Alerts",
        icon: "notifications-outline",
        badgeCount: unreadCount
      }
    ],
    [unreadCount]
  );

  const personalRule = useMemo(
    () => fareRules.find((r) => r.service_type === "driver_for_my_car") ?? null,
    [fareRules]
  );
  const showroomRule = useMemo(
    () => fareRules.find((r) => r.service_type === "showroom_delivery") ?? null,
    [fareRules]
  );

  const ongoingBooking = activeBookings[0] ?? null;
  const primaryCar =
    savedCars.find((c) => c.isPrimary) ?? savedCars[0] ?? null;
  const activeLanguage = useMemo(
    () =>
      APP_LANGUAGE_OPTIONS.find((l) => l.key === appSettings.language) ??
      APP_LANGUAGE_OPTIONS[0],
    [appSettings.language]
  );

  return (
    <View style={styles.root}>
      <View style={styles.topHeader}>
        <View style={styles.rowBetween}>
          <View style={styles.flex1}>
            <Text style={typography.title}>
              {profile?.full_name
                ? `${activeLanguage.greetingWord}, ${
                    profile.full_name.split(" ")[0]
                  }`
                : BRAND_CONFIG.appName}
            </Text>
            <Text style={typography.caption}>
              {BRAND_CONFIG.defaultCity} ·{" "}
              {userId ? activeLanguage.subtitle : "Guest Preview"}
            </Text>
          </View>
          {!userId ? (
            <Button
              title="Sign In"
              variant="accent"
              size="sm"
              onPress={() => setBrowsingGuest(false)}
            />
          ) : (
            <Pressable
              onPress={() => {
                setGarageSubTab("cars");
                setActiveTab("garage");
              }}
              style={styles.garagePill}
            >
              <AppIcon
                name="car-outline"
                size={15}
                color={theme.colors.primary}
              />
              <Text style={styles.garagePillText} numberOfLines={1}>
                {primaryCar
                  ? `${primaryCar.make} ${primaryCar.model}`
                  : "Add Car"}
              </Text>
            </Pressable>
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

      {homeSubTab === "request" && (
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
          {/* Active Trip Hero Banner */}
          {ongoingBooking && (
            <SectionCard tone="dark">
              <View style={styles.rowBetween}>
                <Badge
                  label={BOOKING_STATUS_LABELS[ongoingBooking.status]}
                  tone="accent"
                />
                <Text style={styles.darkCode}>
                  {ongoingBooking.booking_code}
                </Text>
              </View>
              <Text style={styles.darkHeadline}>
                {ongoingBooking.service_type === "showroom_delivery"
                  ? ongoingBooking.showroom_name ?? "Showroom Delivery"
                  : "Driver for My Car"}
              </Text>
              <Text style={styles.darkSub} numberOfLines={2}>
                {ongoingBooking.pickup_address} →{" "}
                {ongoingBooking.destination_address}
              </Text>
              <Button
                title="Track Live Trip"
                variant="accent"
                size="sm"
                icon="navigate-circle"
                onPress={() => {
                  setBookingsSubTab("active");
                  setActiveTab("bookings");
                  loadBookingDetails(ongoingBooking);
                }}
              />
            </SectionCard>
          )}

          {/* Primary Services (Separate Pages) */}
          <View style={styles.sectionHeaderRow}>
            <Text style={typography.sectionTitle}>Choose a Service</Text>
            <Pressable onPress={() => setHomeSubTab("fares")}>
              <Text style={styles.linkText}>Pune Fare Chart</Text>
            </Pressable>
          </View>

          <View style={isWide ? styles.wideTwoColWrap : styles.stack}>
            <Pressable
              accessibilityRole="button"
              onPress={() => openBookingRoute("driver_for_my_car", "in_city")}
              style={({ pressed }) => [
                styles.serviceCard,
                isWide && styles.wideCardHalf,
                pressed && { opacity: 0.92 }
              ]}
            >
              <Image
                source={require("../../assets/images/driver-cockpit.jpg")}
                style={styles.serviceBanner}
                resizeMode="cover"
              />
              <View style={styles.serviceBody}>
                <View style={styles.rowBetween}>
                  <Badge label="Personal Car" tone="accent" />
                  {personalRule && (
                    <Text style={styles.fromPrice}>
                      From {BRAND_CONFIG.currencySymbol}
                      {personalRule.minimum_fare_inr}
                    </Text>
                  )}
                </View>
                <Text style={typography.sectionTitle}>Driver for My Car</Text>
                <Text style={typography.body}>
                  Hire a vetted driver for your own car across Pune, airport
                  transfers, round trips, or outstation travel.
                </Text>
                <View style={styles.serviceCtaRow}>
                  <Text style={styles.serviceCtaAccent}>Book a Driver</Text>
                  <AppIcon
                    name="arrow-forward"
                    size={16}
                    color={theme.colors.accent}
                  />
                </View>
              </View>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => openBookingRoute("showroom_delivery")}
              style={({ pressed }) => [
                styles.serviceCard,
                isWide && styles.wideCardHalf,
                pressed && { opacity: 0.92 }
              ]}
            >
              <Image
                source={require("../../assets/images/showroom-handover.jpg")}
                style={styles.serviceBanner}
                resizeMode="cover"
              />
              <View style={styles.serviceBody}>
                <View style={styles.rowBetween}>
                  <Badge label="Dealership Handover" tone="secondary" />
                  {showroomRule && (
                    <Text style={styles.fromPriceSecondary}>
                      From {BRAND_CONFIG.currencySymbol}
                      {showroomRule.minimum_fare_inr}
                    </Text>
                  )}
                </View>
                <Text style={typography.sectionTitle}>
                  New Vehicle Showroom Delivery
                </Text>
                <Text style={typography.body}>
                  Verified driver collects your new car from the showroom with
                  collection &amp; delivery inspection photos.
                </Text>
                <View style={styles.serviceCtaRow}>
                  <Text style={styles.serviceCtaSecondary}>
                    Schedule Delivery
                  </Text>
                  <AppIcon
                    name="arrow-forward"
                    size={16}
                    color={theme.colors.secondary}
                  />
                </View>
              </View>
            </Pressable>
          </View>

          {/* DriveU-Inspired Travel Modes */}
          <View style={styles.sectionHeaderRow}>
            <Text style={typography.sectionTitle}>Travel Modes</Text>
            <Text style={typography.caption}>Opens tailored booking</Text>
          </View>

          <View style={isWide ? styles.wideThreeColWrap : styles.modeGrid}>
            {DRIVE_TRAVEL_MODES.map((mode) => (
              <Pressable
                key={mode.key}
                accessibilityRole="button"
                onPress={() => openBookingRoute("driver_for_my_car", mode.key)}
                style={({ pressed }) => [
                  styles.modeTile,
                  isWide ? styles.wideCardThird : styles.modeTileHalf,
                  pressed && { opacity: 0.85 }
                ]}
              >
                <View style={styles.rowBetween}>
                  <View style={styles.modeIconWrap}>
                    <AppIcon
                      name={mode.icon}
                      size={18}
                      color={theme.colors.accent}
                    />
                  </View>
                  <Badge label={mode.badge} tone="neutral" />
                </View>
                <Text style={typography.headline}>{mode.title}</Text>
                <Text style={typography.caption} numberOfLines={2}>
                  {mode.subtitle}
                </Text>
              </Pressable>
            ))}

            <Pressable
              accessibilityRole="button"
              onPress={() => openBookingRoute("showroom_delivery")}
              style={({ pressed }) => [
                styles.modeTile,
                isWide ? styles.wideCardThird : styles.modeTileHalf,
                pressed && { opacity: 0.85 }
              ]}
            >
              <View style={styles.rowBetween}>
                <View style={styles.modeIconWrapSecondary}>
                  <AppIcon
                    name="camera-outline"
                    size={18}
                    color={theme.colors.secondary}
                  />
                </View>
                <Badge label="Photo Proof" tone="secondary" />
              </View>
              <Text style={typography.headline}>Showroom Pickup</Text>
              <Text style={typography.caption} numberOfLines={2}>
                New car collection &amp; doorstep handover
              </Text>
            </Pressable>
          </View>

          {/* My Garage & Saved Places Quick Launch */}
          <View style={isWide ? styles.wideTwoColWrap : styles.stack}>
            <View style={isWide ? styles.wideCardHalf : undefined}>
              <SectionCard tone="muted">
                <View style={styles.rowBetween}>
                  <Text style={typography.sectionTitle}>My Garage</Text>
                  <Pressable
                    onPress={() => {
                      setGarageSubTab("cars");
                      setActiveTab("garage");
                    }}
                  >
                    <Text style={styles.linkText}>Manage</Text>
                  </Pressable>
                </View>
                {primaryCar ? (
                  <View style={styles.quickSummary}>
                    <Text style={typography.headline}>
                      {primaryCar.nickname}
                    </Text>
                    <Text style={typography.caption}>
                      {primaryCar.make} {primaryCar.model} ·{" "}
                      {primaryCar.transmission === "automatic"
                        ? "Automatic"
                        : "Manual"}
                    </Text>
                    <Button
                      title="Book Driver for This Car"
                      variant="primary"
                      size="sm"
                      icon="car-sport-outline"
                      onPress={() =>
                        applyBookingPrefill({
                          serviceType: "driver_for_my_car",
                          travelMode: "in_city",
                          vehicleMake: primaryCar.make,
                          vehicleModel: primaryCar.model,
                          vehicleTransmission: primaryCar.transmission
                        })
                      }
                    />
                  </View>
                ) : (
                  <View style={styles.quickSummary}>
                    <Text style={typography.body}>
                      Save your car&apos;s make, model, and transmission for
                      faster bookings.
                    </Text>
                    <Button
                      title="Add Your Car"
                      variant="outline"
                      size="sm"
                      icon="add"
                      onPress={() => {
                        setGarageSubTab("cars");
                        setActiveTab("garage");
                      }}
                    />
                  </View>
                )}
              </SectionCard>
            </View>

            <View style={isWide ? styles.wideCardHalf : undefined}>
              <SectionCard tone="muted">
                <View style={styles.rowBetween}>
                  <Text style={typography.sectionTitle}>Saved Places</Text>
                  <Pressable
                    onPress={() => {
                      setGarageSubTab("addresses");
                      setActiveTab("garage");
                    }}
                  >
                    <Text style={styles.linkText}>Manage</Text>
                  </Pressable>
                </View>
                {savedAddresses.length > 0 ? (
                  <View style={styles.quickSummary}>
                    <Text style={typography.caption}>
                      Tap a place to start a booking from there:
                    </Text>
                    <View style={styles.wrapChips}>
                      {savedAddresses.slice(0, 4).map((addr) => (
                        <Pressable
                          key={addr.id}
                          onPress={() =>
                            applyBookingPrefill({
                              serviceType: "driver_for_my_car",
                              travelMode: "in_city",
                              pickupAddress: addr.address
                            })
                          }
                          style={styles.placeChip}
                        >
                          <AppIcon
                            name="location-outline"
                            size={14}
                            color={theme.colors.accent}
                          />
                          <Text style={styles.placeChipText}>
                            From {addr.label}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                ) : (
                  <View style={styles.quickSummary}>
                    <Text style={typography.body}>
                      Save Home, Work, or frequent Pune spots for one-tap
                      pickup selection.
                    </Text>
                    <Button
                      title="Add Saved Place"
                      variant="outline"
                      size="sm"
                      icon="location-outline"
                      onPress={() => {
                        setGarageSubTab("addresses");
                        setActiveTab("garage");
                      }}
                    />
                  </View>
                )}
              </SectionCard>
            </View>
          </View>

          {favouriteDrivers.length > 0 && (
            <SectionCard>
              <View style={styles.rowBetween}>
                <Text style={typography.sectionTitle}>Favourite Drivers</Text>
                <Badge
                  label={`${favouriteDrivers.length} Saved`}
                  tone="accent"
                />
              </View>
              <Text style={typography.caption}>
                Tap a saved driver to start a booking with them requested.
              </Text>
              <View style={styles.wrapChips}>
                {favouriteDrivers.map((drv) => (
                  <Pressable
                    key={drv.id}
                    onPress={() => openBookingRoute("driver_for_my_car", "in_city")}
                    style={styles.placeChip}
                  >
                    <AppIcon
                      name="heart"
                      size={14}
                      color={theme.colors.danger}
                    />
                    <Text style={styles.placeChipText}>
                      {drv.fullName} · {drv.homeZone}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </SectionCard>
          )}

          {/* Trust & Safety Strip */}
          <SectionCard tone="warm">
            <View style={styles.rowBetween}>
              <Text style={typography.sectionTitle}>
                Built for Safe Pune Drives
              </Text>
              <Pressable onPress={() => openProfileRoute("safety")}>
                <Text style={styles.linkText}>Safety &amp; SOS</Text>
              </Pressable>
            </View>
            <View style={isWide ? styles.wideThreeColWrap : styles.stack}>
              <View style={styles.trustItem}>
                <AppIcon
                  name="shield-checkmark-outline"
                  size={18}
                  color={theme.colors.accent}
                />
                <Text style={typography.caption}>
                  KYC-verified drivers approved by Operations
                </Text>
              </View>
              <View style={styles.trustItem}>
                <AppIcon
                  name="receipt-outline"
                  size={18}
                  color={theme.colors.accent}
                />
                <Text style={typography.caption}>
                  Upfront Pune fare estimate before booking
                </Text>
              </View>
              <View style={styles.trustItem}>
                <AppIcon
                  name="cash-outline"
                  size={18}
                  color={theme.colors.accent}
                />
                <Text style={typography.caption}>
                  Simple Cash or UPI settlement after trip
                </Text>
              </View>
            </View>
          </SectionCard>
        </ScrollView>
      )}

      {homeSubTab === "fares" && (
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
          <SectionCard tone="muted">
            <Text style={typography.sectionTitle}>
              {BRAND_CONFIG.defaultCity} Transparent Fare Rules
            </Text>
            <Text style={typography.body}>
              Upfront estimates follow active {BRAND_CONFIG.defaultCity}{" "}
              pricing rules managed by Operations. Settlements are made via Cash
              or UPI.
            </Text>
          </SectionCard>

          {!userId ? (
            <SectionCard>
              <Text style={typography.sectionTitle}>
                Sign in to view live Pune tariff rules
              </Text>
              <Text style={typography.body}>
                Active fare rules load securely once you sign in with your
                mobile number.
              </Text>
              <Button
                title="Go to Sign In"
                variant="accent"
                onPress={() => setBrowsingGuest(false)}
              />
            </SectionCard>
          ) : loadingRules && fareRules.length === 0 ? (
            <SectionCard>
              <ActivityIndicator color={theme.colors.primary} />
            </SectionCard>
          ) : fareRules.length === 0 ? (
            <SectionCard>
              <Text style={typography.sectionTitle}>
                No active fare rules loaded
              </Text>
              <Text style={typography.body}>
                Pull to refresh or check your connection to load Pune pricing.
              </Text>
              <Button
                title="Refresh Tariffs"
                variant="outline"
                onPress={refreshLiveData}
              />
            </SectionCard>
          ) : (
            <View style={isWide ? styles.wideTwoColWrap : styles.stack}>
              {fareRules.map((rule) => {
                const isShowroom = rule.service_type === "showroom_delivery";
                return (
                  <View
                    key={rule.id}
                    style={isWide ? styles.wideCardHalf : undefined}
                  >
                    <SectionCard>
                      <View style={styles.rowBetween}>
                        <Badge
                          label={
                            isShowroom
                              ? "Showroom Delivery"
                              : "Driver for My Car"
                          }
                          tone={isShowroom ? "secondary" : "accent"}
                        />
                        <Text style={typography.caption}>{rule.city}</Text>
                      </View>
                      <View style={styles.fareGridRow}>
                        <Text style={typography.body}>
                          Base Fare (first {rule.base_distance_km} km)
                        </Text>
                        <Text style={typography.label}>
                          {BRAND_CONFIG.currencySymbol}
                          {rule.base_fare_inr}
                        </Text>
                      </View>
                      <View style={styles.fareGridRow}>
                        <Text style={typography.body}>Extra Distance Rate</Text>
                        <Text style={typography.label}>
                          {BRAND_CONFIG.currencySymbol}
                          {rule.per_km_rate_inr}/km
                        </Text>
                      </View>
                      {!isShowroom && (
                        <View style={styles.fareGridRow}>
                          <Text style={typography.body}>
                            Round Trip Multiplier
                          </Text>
                          <Text style={typography.label}>
                            {rule.round_trip_multiplier}x
                          </Text>
                        </View>
                      )}
                      {isShowroom && (
                        <View style={styles.fareGridRow}>
                          <Text style={typography.body}>
                            Showroom Handling Fee
                          </Text>
                          <Text style={typography.label}>
                            {BRAND_CONFIG.currencySymbol}
                            {rule.showroom_handling_fee_inr}
                          </Text>
                        </View>
                      )}
                      <View style={styles.fareGridRow}>
                        <Text style={typography.body}>Night Surcharge</Text>
                        <Text style={typography.label}>
                          {BRAND_CONFIG.currencySymbol}
                          {rule.night_surcharge_inr}
                        </Text>
                      </View>
                      <View style={styles.fareGridRow}>
                        <Text style={typography.body}>Minimum Fare</Text>
                        <Text style={styles.fareAccentText}>
                          {BRAND_CONFIG.currencySymbol}
                          {rule.minimum_fare_inr}
                        </Text>
                      </View>
                      <Button
                        title={
                          isShowroom
                            ? "Schedule Showroom Delivery"
                            : "Book a Driver"
                        }
                        variant={isShowroom ? "secondary" : "accent"}
                        size="sm"
                        onPress={() =>
                          openBookingRoute(
                            isShowroom
                              ? "showroom_delivery"
                              : "driver_for_my_car"
                          )
                        }
                      />
                    </SectionCard>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}

      {homeSubTab === "updates" && (
        <ScrollView
          contentContainerStyle={[
            styles.scrollBody,
            !isWide && styles.scrollBodyMobile
          ]}
        >
          {notifications.length === 0 ? (
            <SectionCard tone="muted">
              <Text style={typography.sectionTitle}>No trip alerts yet</Text>
              <Text style={typography.body}>
                Live driver assignments and booking milestone changes appear
                here automatically while your trip is active.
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
                      <Badge
                        label={item.category.toUpperCase()}
                        tone="secondary"
                      />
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
    paddingBottom: theme.spacing.xxxl
  },
  scrollBodyMobile: {
    paddingBottom: 112
  },
  stack: { gap: theme.spacing.md },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: theme.spacing.sm
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4
  },
  flex1: { flex: 1 },
  garagePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    maxWidth: 160
  },
  garagePillText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: theme.colors.textPrimary
  },
  darkCode: {
    fontSize: 12.5,
    fontWeight: "700",
    color: theme.colors.onDarkMuted
  },
  darkHeadline: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.onDark
  },
  darkSub: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.onDarkMuted
  },
  wideTwoColWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.md
  },
  wideCardHalf: {
    width: "48.8%"
  },
  wideThreeColWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.md
  },
  wideCardThird: {
    width: "31.8%"
  },
  serviceCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: "hidden",
    boxShadow: theme.shadows.card
  },
  serviceBanner: {
    width: "100%",
    height: 126
  },
  serviceBody: {
    padding: theme.spacing.lg,
    gap: 6
  },
  fromPrice: {
    fontSize: 13,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
    color: theme.colors.accent
  },
  fromPriceSecondary: {
    fontSize: 13,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
    color: theme.colors.secondary
  },
  serviceCtaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6
  },
  serviceCtaAccent: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.accent
  },
  serviceCtaSecondary: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.secondary
  },
  modeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm
  },
  modeTile: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: 6,
    boxShadow: theme.shadows.card
  },
  modeTileHalf: {
    width: "48.6%"
  },
  modeIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: theme.colors.accentSoft,
    alignItems: "center",
    justifyContent: "center"
  },
  modeIconWrapSecondary: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: theme.colors.secondarySoft,
    alignItems: "center",
    justifyContent: "center"
  },
  quickSummary: {
    gap: 8
  },
  wrapChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6
  },
  placeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card
  },
  placeChipText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: theme.colors.textPrimary
  },
  trustItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    minWidth: 180
  },
  fareGridRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  fareAccentText: {
    fontSize: 15,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    color: theme.colors.accent
  },
  linkText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: theme.colors.secondary
  }
});
