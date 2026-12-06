import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions
} from "react-native";
import {
  BOOKING_STATUS_LABELS,
  BRAND_CONFIG,
  calculateEstimatedFare,
  driverForMyCarBookingSchema,
  showroomDeliveryBookingSchema,
  type BookingTiming,
  type FareBreakdown,
  type FareRule,
  type ServiceType,
  type TripType
} from "@drivepro/shared";
import { AppIcon } from "../components/ui/AppIcon";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { SectionCard } from "../components/ui/SectionCard";
import { SegmentedTabs, type SubTabOption } from "../components/ui/SegmentedTabs";
import { useClientApp } from "../context/ClientAppContext";
import { computePresetIso, SCHEDULE_PRESETS } from "../data/clientCatalog";
import { supabase } from "../lib/supabase";
import { theme, typography } from "../theme/tokens";
import type {
  BookingDraftPrefill,
  HomeSubTab,
  SavedAddress,
  SavedCar
} from "../types/clientApp";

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
    fareRules,
    loadingRules,
    activeBookings,
    loadBookingDetails,
    savedCars,
    savedAddresses,
    bookingDraftPrefill,
    clearBookingPrefill,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    loadingSync,
    refreshLiveData
  } = useClientApp();

  const [selectedService, setSelectedService] =
    useState<ServiceType>("driver_for_my_car");

  useEffect(() => {
    if (bookingDraftPrefill?.serviceType) {
      setSelectedService(bookingDraftPrefill.serviceType);
    }
  }, [bookingDraftPrefill]);

  const subTabs: Array<SubTabOption<HomeSubTab>> = useMemo(
    () => [
      { key: "request", label: "Book a Driver", icon: "car-outline" },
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

  const activeRule = useMemo(
    () => fareRules.find((r) => r.service_type === selectedService) ?? null,
    [fareRules, selectedService]
  );

  const ongoingBooking = activeBookings[0] ?? null;

  async function handleBookingSuccess(timing: BookingTiming) {
    await refreshLiveData();
    setBookingsSubTab(timing === "scheduled" ? "scheduled" : "active");
    setActiveTab("bookings");
  }

  return (
    <View style={styles.root}>
      <View style={styles.topHeader}>
        <View style={styles.rowBetween}>
          <View style={styles.flex1}>
            <Text style={typography.title}>{BRAND_CONFIG.appName}</Text>
            <Text style={typography.caption}>
              {BRAND_CONFIG.defaultCity} ·{" "}
              {userId ? "Ready to book" : "Guest Preview"}
            </Text>
          </View>
          {!userId && (
            <Button
              title="Sign In"
              variant="accent"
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

      {homeSubTab === "request" && (
        <KeyboardAvoidingView
          style={styles.flex1}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={[
              styles.scrollBody,
              !isWide && styles.scrollBodyMobile
            ]}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={loadingSync}
                onRefresh={refreshLiveData}
              />
            }
          >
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
                  title="Track Active Booking"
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

            <View style={isWide ? styles.wideGrid : styles.stack}>
              {/* Left / Top Column: Service Choice + Quick Garage/Places */}
              <View style={isWide ? styles.wideSideCol : styles.stack}>
                <View style={styles.serviceSelector}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{
                      selected: selectedService === "driver_for_my_car"
                    }}
                    style={({ pressed }) => [
                      styles.serviceTab,
                      selectedService === "driver_for_my_car" &&
                        styles.serviceTabActive,
                      pressed && { opacity: 0.9 }
                    ]}
                    onPress={() => setSelectedService("driver_for_my_car")}
                  >
                    <Image
                      source={require("../../assets/images/driver-cockpit.jpg")}
                      style={styles.serviceThumb}
                      resizeMode="cover"
                    />
                    <View style={styles.serviceTabBody}>
                      <Badge label="Personal Car" tone="accent" />
                      <Text style={styles.serviceTabTitle}>
                        Driver for My Car
                      </Text>
                      <Text style={styles.serviceTabSub}>
                        One-way or round trip
                      </Text>
                    </View>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{
                      selected: selectedService === "showroom_delivery"
                    }}
                    style={({ pressed }) => [
                      styles.serviceTab,
                      selectedService === "showroom_delivery" &&
                        styles.serviceTabActiveSecondary,
                      pressed && { opacity: 0.9 }
                    ]}
                    onPress={() => setSelectedService("showroom_delivery")}
                  >
                    <Image
                      source={require("../../assets/images/showroom-handover.jpg")}
                      style={styles.serviceThumb}
                      resizeMode="cover"
                    />
                    <View style={styles.serviceTabBody}>
                      <Badge label="Dealership" tone="secondary" />
                      <Text style={styles.serviceTabTitle}>
                        Showroom Delivery
                      </Text>
                      <Text style={styles.serviceTabSub}>
                        Photo-verified handover
                      </Text>
                    </View>
                  </Pressable>
                </View>

                <SectionCard tone="muted">
                  <View style={styles.rowBetween}>
                    <Text style={typography.label}>My Garage &amp; Places</Text>
                    <Pressable
                      onPress={() => {
                        setGarageSubTab(
                          savedCars.length === 0 ? "cars" : "addresses"
                        );
                        setActiveTab("garage");
                      }}
                    >
                      <Text style={styles.linkText}>Manage</Text>
                    </Pressable>
                  </View>
                  <Text style={typography.caption}>
                    {savedCars.length} saved car
                    {savedCars.length === 1 ? "" : "s"} ·{" "}
                    {savedAddresses.length} saved address
                    {savedAddresses.length === 1 ? "" : "es"}
                  </Text>
                  <View style={styles.rowGap}>
                    <Button
                      title="Open My Garage"
                      variant="outline"
                      size="sm"
                      icon="car-outline"
                      style={styles.flex1}
                      onPress={() => {
                        setGarageSubTab("cars");
                        setActiveTab("garage");
                      }}
                    />
                    <Button
                      title="Saved Places"
                      variant="outline"
                      size="sm"
                      icon="location-outline"
                      style={styles.flex1}
                      onPress={() => {
                        setGarageSubTab("addresses");
                        setActiveTab("garage");
                      }}
                    />
                  </View>
                </SectionCard>
              </View>

              {/* Right / Main Column: Dedicated Service Form */}
              <View style={isWide ? styles.wideMainCol : styles.stack}>
                {selectedService === "driver_for_my_car" ? (
                  <DriverForMyCarForm
                    userId={userId}
                    fareRule={activeRule}
                    loadingRules={loadingRules}
                    savedCars={savedCars}
                    savedAddresses={savedAddresses}
                    prefill={
                      bookingDraftPrefill?.serviceType === "driver_for_my_car"
                        ? bookingDraftPrefill
                        : null
                    }
                    onConsumedPrefill={clearBookingPrefill}
                    onBookingCreated={handleBookingSuccess}
                    onRequireLogin={() => setBrowsingGuest(false)}
                    onOpenFareGuide={() => setHomeSubTab("fares")}
                  />
                ) : (
                  <ShowroomDeliveryForm
                    userId={userId}
                    fareRule={activeRule}
                    loadingRules={loadingRules}
                    savedCars={savedCars}
                    savedAddresses={savedAddresses}
                    prefill={
                      bookingDraftPrefill?.serviceType === "showroom_delivery"
                        ? bookingDraftPrefill
                        : null
                    }
                    onConsumedPrefill={clearBookingPrefill}
                    onBookingCreated={handleBookingSuccess}
                    onRequireLogin={() => setBrowsingGuest(false)}
                    onOpenFareGuide={() => setHomeSubTab("fares")}
                  />
                )}
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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

interface ServiceFormProps {
  userId: string | null;
  fareRule: FareRule | null;
  loadingRules: boolean;
  savedCars: SavedCar[];
  savedAddresses: SavedAddress[];
  prefill: BookingDraftPrefill | null;
  onConsumedPrefill: () => void;
  onBookingCreated: (timing: BookingTiming) => Promise<void>;
  onRequireLogin: () => void;
  onOpenFareGuide: () => void;
}

function DriverForMyCarForm({
  userId,
  fareRule,
  loadingRules,
  savedCars,
  savedAddresses,
  prefill,
  onConsumedPrefill,
  onBookingCreated,
  onRequireLogin,
  onOpenFareGuide
}: ServiceFormProps) {
  const primaryCar =
    savedCars.find((c) => c.isPrimary) ?? savedCars[0] ?? null;

  const [tripType, setTripType] = useState<TripType>("one_way");
  const [timing, setTiming] = useState<BookingTiming>("immediate");
  const [schedulePreset, setSchedulePreset] = useState<string>("in_2h");
  const [pickupAddress, setPickupAddress] = useState("");
  const [destinationAddress, setDestinationAddress] = useState("");
  const [distanceKm, setDistanceKm] = useState("");
  const [transmissionPref, setTransmissionPref] = useState<
    "manual" | "automatic"
  >(primaryCar?.transmission ?? "manual");
  const [isNightTrip, setIsNightTrip] = useState(false);
  const [bookingForOther, setBookingForOther] = useState(false);
  const [otherContact, setOtherContact] = useState("");
  const [selectedCarLabel, setSelectedCarLabel] = useState<string | null>(
    primaryCar ? `${primaryCar.make} ${primaryCar.model}` : null
  );
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.pickupAddress) setPickupAddress(prefill.pickupAddress);
    if (prefill.destinationAddress)
      setDestinationAddress(prefill.destinationAddress);
    if (prefill.estimatedDistanceKm) setDistanceKm(prefill.estimatedDistanceKm);
    if (prefill.vehicleTransmission)
      setTransmissionPref(prefill.vehicleTransmission);
    if (prefill.vehicleMake) {
      setSelectedCarLabel(
        `${prefill.vehicleMake} ${prefill.vehicleModel ?? ""}`.trim()
      );
    }
    onConsumedPrefill();
  }, [prefill, onConsumedPrefill]);

  const parsedKm = Number.parseFloat(distanceKm);
  const breakdown = useMemo(() => {
    if (!fareRule || !Number.isFinite(parsedKm) || parsedKm <= 0) return null;
    return calculateEstimatedFare(fareRule, {
      serviceType: "driver_for_my_car",
      distanceKm: parsedKm,
      tripType,
      isNightTrip
    });
  }, [fareRule, parsedKm, tripType, isNightTrip]);

  function applyCar(car: SavedCar) {
    setSelectedCarLabel(`${car.make} ${car.model}`.trim());
    setTransmissionPref(car.transmission);
  }

  async function handleSubmit() {
    setError(null);
    if (!userId) {
      onRequireLogin();
      return;
    }

    const scheduledIso =
      timing === "scheduled" ? computePresetIso(schedulePreset) : null;

    const noteParts = [
      `Transmission: ${transmissionPref}`,
      selectedCarLabel ? `Car: ${selectedCarLabel}` : null,
      isNightTrip ? "Night window selected" : null,
      bookingForOther && otherContact.trim()
        ? `Guest contact: ${otherContact.trim()}`
        : null,
      notes.trim() || null
    ].filter(Boolean);

    const validation = driverForMyCarBookingSchema.safeParse({
      service_type: "driver_for_my_car",
      pickup_address: pickupAddress.trim(),
      destination_address: destinationAddress.trim(),
      estimated_distance_km: Number.isFinite(parsedKm) ? parsedKm : -1,
      trip_type: tripType,
      booking_timing: timing,
      scheduled_at: scheduledIso,
      customer_notes: noteParts.join(" · ") || null
    });

    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? "Check booking inputs.");
      return;
    }
    if (!Number.isFinite(parsedKm) || parsedKm <= 0) {
      setError("Enter a valid estimated distance in km.");
      return;
    }
    if (!breakdown) {
      setError("Active Pune fare rules are not loaded. Refresh and try again.");
      return;
    }

    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from("bookings").insert({
        customer_id: userId,
        service_type: "driver_for_my_car",
        trip_type: tripType,
        booking_timing: timing,
        scheduled_at: scheduledIso,
        pickup_address: pickupAddress.trim(),
        destination_address: destinationAddress.trim(),
        estimated_distance_km: parsedKm,
        vehicle_transmission: transmissionPref,
        customer_notes: noteParts.join(" · ") || null,
        estimated_fare_inr: breakdown.estimatedTotalInr
      });

      if (insertError) {
        setError(insertError.message);
      } else {
        await onBookingCreated(timing);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not submit booking."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SectionCard>
      <View style={styles.rowBetween}>
        <Text style={typography.sectionTitle}>Driver for My Car</Text>
        <Badge label="Personal Vehicle" tone="accent" />
      </View>

      {savedCars.length > 0 && (
        <View style={styles.quickBlock}>
          <Text style={typography.caption}>Select from My Garage</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipScroll}
          >
            {savedCars.map((car) => {
              const label = `${car.make} ${car.model}`.trim();
              const active = selectedCarLabel === label;
              return (
                <Pressable
                  key={car.id}
                  onPress={() => applyCar(car)}
                  style={[styles.miniChip, active && styles.miniChipActive]}
                >
                  <Text
                    style={[
                      styles.miniChipText,
                      active && styles.miniChipTextActive
                    ]}
                  >
                    {car.nickname || label} ({car.transmission})
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}

      <Text style={typography.label}>Trip Type</Text>
      <View style={styles.chipRow}>
        {(
          [
            { key: "one_way", label: "One-Way" },
            { key: "round_trip", label: "Round Trip" }
          ] as const
        ).map((opt) => (
          <Pressable
            key={opt.key}
            style={[styles.chip, tripType === opt.key && styles.chipActive]}
            onPress={() => setTripType(opt.key)}
          >
            <Text
              style={[
                styles.chipText,
                tripType === opt.key && styles.chipTextActive
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={typography.label}>When do you need the driver?</Text>
      <View style={styles.chipRow}>
        {(
          [
            { key: "immediate", label: "Immediate" },
            { key: "scheduled", label: "Book for Later" }
          ] as const
        ).map((opt) => (
          <Pressable
            key={opt.key}
            style={[styles.chip, timing === opt.key && styles.chipActive]}
            onPress={() => setTiming(opt.key)}
          >
            <Text
              style={[
                styles.chipText,
                timing === opt.key && styles.chipTextActive
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {timing === "scheduled" && (
        <View style={styles.quickBlock}>
          <Text style={typography.caption}>Select pickup window</Text>
          <View style={styles.wrapChips}>
            {SCHEDULE_PRESETS.map((p) => {
              const active = schedulePreset === p.key;
              return (
                <Pressable
                  key={p.key}
                  onPress={() => setSchedulePreset(p.key)}
                  style={[styles.miniChip, active && styles.miniChipActive]}
                >
                  <Text
                    style={[
                      styles.miniChipText,
                      active && styles.miniChipTextActive
                    ]}
                  >
                    {p.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      <Text style={typography.label}>Pickup Address</Text>
      {savedAddresses.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}
        >
          {savedAddresses.map((addr) => (
            <Pressable
              key={`pu-${addr.id}`}
              onPress={() => setPickupAddress(addr.address)}
              style={styles.miniChip}
            >
              <Text style={styles.miniChipText}>Pickup: {addr.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
      <TextInput
        style={styles.input}
        value={pickupAddress}
        onChangeText={setPickupAddress}
        placeholder="e.g. Wakad, Pune"
        placeholderTextColor={theme.colors.textMuted}
      />

      <Text style={typography.label}>Destination Address</Text>
      {savedAddresses.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}
        >
          {savedAddresses.map((addr) => (
            <Pressable
              key={`dr-${addr.id}`}
              onPress={() => setDestinationAddress(addr.address)}
              style={styles.miniChip}
            >
              <Text style={styles.miniChipText}>Drop: {addr.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
      <TextInput
        style={styles.input}
        value={destinationAddress}
        onChangeText={setDestinationAddress}
        placeholder="e.g. Pune Airport, Lohegaon"
        placeholderTextColor={theme.colors.textMuted}
      />

      <View style={styles.rowGap}>
        <View style={styles.flex1}>
          <Text style={typography.label}>Est. Distance (km)</Text>
          <TextInput
            style={styles.input}
            value={distanceKm}
            onChangeText={setDistanceKm}
            placeholder="e.g. 22"
            placeholderTextColor={theme.colors.textMuted}
            keyboardType="decimal-pad"
          />
        </View>
        <View style={styles.flex1}>
          <Text style={typography.label}>Car Transmission</Text>
          <View style={styles.chipRow}>
            {(["manual", "automatic"] as const).map((tx) => (
              <Pressable
                key={tx}
                style={[
                  styles.chip,
                  transmissionPref === tx && styles.chipActive
                ]}
                onPress={() => setTransmissionPref(tx)}
              >
                <Text
                  style={[
                    styles.chipText,
                    transmissionPref === tx && styles.chipTextActive
                  ]}
                >
                  {tx === "manual" ? "Manual" : "Auto"}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.toggleRow}>
        <View style={styles.flex1}>
          <Text style={typography.label}>Night Trip Window</Text>
          <Text style={typography.caption}>
            Applies night surcharge when travelling late hours
          </Text>
        </View>
        <Switch value={isNightTrip} onValueChange={setIsNightTrip} />
      </View>

      <View style={styles.toggleRow}>
        <View style={styles.flex1}>
          <Text style={typography.label}>Booking for Someone Else</Text>
          <Text style={typography.caption}>
            Add passenger name &amp; contact for the driver
          </Text>
        </View>
        <Switch value={bookingForOther} onValueChange={setBookingForOther} />
      </View>

      {bookingForOther && (
        <TextInput
          style={styles.input}
          value={otherContact}
          onChangeText={setOtherContact}
          placeholder="Passenger name & +91 mobile"
          placeholderTextColor={theme.colors.textMuted}
        />
      )}

      <Text style={typography.label}>Driver Instructions (optional)</Text>
      <TextInput
        style={styles.input}
        value={notes}
        onChangeText={setNotes}
        placeholder="Gate code, parking floor, or timing notes"
        placeholderTextColor={theme.colors.textMuted}
      />

      <FareEstimateBox
        loading={loadingRules}
        breakdown={breakdown}
        isSignedIn={Boolean(userId)}
        onOpenFareGuide={onOpenFareGuide}
      />

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <Button
        title={userId ? "Submit Driver Request" : "Sign In to Book"}
        variant="accent"
        size="lg"
        icon="checkmark-circle"
        loading={submitting}
        onPress={handleSubmit}
      />
    </SectionCard>
  );
}

function ShowroomDeliveryForm({
  userId,
  fareRule,
  loadingRules,
  savedCars,
  savedAddresses,
  prefill,
  onConsumedPrefill,
  onBookingCreated,
  onRequireLogin,
  onOpenFareGuide
}: ServiceFormProps) {
  const [showroomName, setShowroomName] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [destinationAddress, setDestinationAddress] = useState("");
  const [vehicleMake, setVehicleMake] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [transmission, setTransmission] = useState<"manual" | "automatic">(
    "automatic"
  );
  const [schedulePreset, setSchedulePreset] = useState<string>("tomorrow_9am");
  const [distanceKm, setDistanceKm] = useState("");
  const [isNightTrip, setIsNightTrip] = useState(false);
  const [vehicleNotes, setVehicleNotes] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.showroomName) setShowroomName(prefill.showroomName);
    if (prefill.pickupAddress) setPickupAddress(prefill.pickupAddress);
    if (prefill.destinationAddress)
      setDestinationAddress(prefill.destinationAddress);
    if (prefill.vehicleMake) setVehicleMake(prefill.vehicleMake);
    if (prefill.vehicleModel) setVehicleModel(prefill.vehicleModel);
    if (prefill.vehicleTransmission)
      setTransmission(prefill.vehicleTransmission);
    if (prefill.estimatedDistanceKm) setDistanceKm(prefill.estimatedDistanceKm);
    onConsumedPrefill();
  }, [prefill, onConsumedPrefill]);

  const parsedKm = Number.parseFloat(distanceKm);
  const breakdown = useMemo(() => {
    if (!fareRule || !Number.isFinite(parsedKm) || parsedKm <= 0) return null;
    return calculateEstimatedFare(fareRule, {
      serviceType: "showroom_delivery",
      distanceKm: parsedKm,
      isNightTrip
    });
  }, [fareRule, parsedKm, isNightTrip]);

  async function handleSubmit() {
    setError(null);
    if (!userId) {
      onRequireLogin();
      return;
    }

    const scheduledIso = computePresetIso(schedulePreset);
    const validation = showroomDeliveryBookingSchema.safeParse({
      service_type: "showroom_delivery",
      showroom_name: showroomName.trim(),
      pickup_address: pickupAddress.trim(),
      destination_address: destinationAddress.trim(),
      estimated_distance_km: Number.isFinite(parsedKm) ? parsedKm : -1,
      vehicle_make: vehicleMake.trim(),
      vehicle_model: vehicleModel.trim(),
      vehicle_transmission: transmission,
      vehicle_notes: vehicleNotes.trim() || null,
      booking_timing: "scheduled",
      scheduled_at: scheduledIso,
      customer_notes: customerNotes.trim() || null
    });

    if (!validation.success) {
      setError(
        validation.error.issues[0]?.message ?? "Complete showroom details."
      );
      return;
    }
    if (!Number.isFinite(parsedKm) || parsedKm <= 0) {
      setError("Enter a valid estimated distance in km.");
      return;
    }
    if (!breakdown) {
      setError("Active Pune fare rules are not loaded. Refresh and try again.");
      return;
    }

    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from("bookings").insert({
        customer_id: userId,
        service_type: "showroom_delivery",
        booking_timing: "scheduled",
        scheduled_at: scheduledIso,
        showroom_name: showroomName.trim(),
        pickup_address: pickupAddress.trim(),
        destination_address: destinationAddress.trim(),
        vehicle_make: vehicleMake.trim(),
        vehicle_model: vehicleModel.trim(),
        vehicle_transmission: transmission,
        vehicle_notes: vehicleNotes.trim() || null,
        customer_notes: customerNotes.trim() || null,
        estimated_distance_km: parsedKm,
        estimated_fare_inr: breakdown.estimatedTotalInr
      });

      if (insertError) {
        setError(insertError.message);
      } else {
        await onBookingCreated("scheduled");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not submit delivery."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SectionCard>
      <View style={styles.rowBetween}>
        <Text style={typography.sectionTitle}>New Vehicle Showroom Delivery</Text>
        <Badge label="Photo Handover" tone="secondary" />
      </View>

      {savedCars.length > 0 && (
        <View style={styles.quickBlock}>
          <Text style={typography.caption}>Quick-fill vehicle from Garage</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipScroll}
          >
            {savedCars.map((car) => (
              <Pressable
                key={`sr-${car.id}`}
                onPress={() => {
                  setVehicleMake(car.make);
                  setVehicleModel(car.model);
                  setTransmission(car.transmission);
                }}
                style={styles.miniChip}
              >
                <Text style={styles.miniChipText}>
                  {car.make} {car.model}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      <Text style={typography.label}>Showroom / Dealership Name</Text>
      <TextInput
        style={styles.input}
        value={showroomName}
        onChangeText={setShowroomName}
        placeholder="e.g. Dealership Name, Baner"
        placeholderTextColor={theme.colors.textMuted}
      />

      <Text style={typography.label}>Showroom Pickup Address</Text>
      <TextInput
        style={styles.input}
        value={pickupAddress}
        onChangeText={setPickupAddress}
        placeholder="Dealership pickup address"
        placeholderTextColor={theme.colors.textMuted}
      />

      <Text style={typography.label}>Delivery Address</Text>
      {savedAddresses.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}
        >
          {savedAddresses.map((addr) => (
            <Pressable
              key={`sr-addr-${addr.id}`}
              onPress={() => setDestinationAddress(addr.address)}
              style={styles.miniChip}
            >
              <Text style={styles.miniChipText}>Deliver to: {addr.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
      <TextInput
        style={styles.input}
        value={destinationAddress}
        onChangeText={setDestinationAddress}
        placeholder="Home or office delivery address"
        placeholderTextColor={theme.colors.textMuted}
      />

      <View style={styles.rowGap}>
        <View style={styles.flex1}>
          <Text style={typography.label}>Vehicle Make</Text>
          <TextInput
            style={styles.input}
            value={vehicleMake}
            onChangeText={setVehicleMake}
            placeholder="e.g. Tata"
            placeholderTextColor={theme.colors.textMuted}
          />
        </View>
        <View style={styles.flex1}>
          <Text style={typography.label}>Vehicle Model</Text>
          <TextInput
            style={styles.input}
            value={vehicleModel}
            onChangeText={setVehicleModel}
            placeholder="e.g. Nexon"
            placeholderTextColor={theme.colors.textMuted}
          />
        </View>
      </View>

      <Text style={typography.label}>Transmission</Text>
      <View style={styles.chipRow}>
        {(["automatic", "manual"] as const).map((tx) => (
          <Pressable
            key={tx}
            style={[styles.chip, transmission === tx && styles.chipActive]}
            onPress={() => setTransmission(tx)}
          >
            <Text
              style={[
                styles.chipText,
                transmission === tx && styles.chipTextActive
              ]}
            >
              {tx === "automatic" ? "Automatic" : "Manual"}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={typography.label}>Preferred Delivery Slot</Text>
      <View style={styles.wrapChips}>
        {SCHEDULE_PRESETS.map((p) => {
          const active = schedulePreset === p.key;
          return (
            <Pressable
              key={`sr-${p.key}`}
              onPress={() => setSchedulePreset(p.key)}
              style={[styles.miniChip, active && styles.miniChipActive]}
            >
              <Text
                style={[
                  styles.miniChipText,
                  active && styles.miniChipTextActive
                ]}
              >
                {p.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={typography.label}>Estimated Distance (km)</Text>
      <TextInput
        style={styles.input}
        value={distanceKm}
        onChangeText={setDistanceKm}
        placeholder="e.g. 15"
        placeholderTextColor={theme.colors.textMuted}
        keyboardType="decimal-pad"
      />

      <View style={styles.toggleRow}>
        <View style={styles.flex1}>
          <Text style={typography.label}>Night Delivery Window</Text>
          <Text style={typography.caption}>
            Applies night surcharge if scheduled late
          </Text>
        </View>
        <Switch value={isNightTrip} onValueChange={setIsNightTrip} />
      </View>

      <Text style={typography.label}>
        Variant / VIN / Temp Plate Ref (optional)
      </Text>
      <TextInput
        style={styles.input}
        value={vehicleNotes}
        onChangeText={setVehicleNotes}
        placeholder="e.g. White XZ+ / Gate pass reference"
        placeholderTextColor={theme.colors.textMuted}
      />

      <Text style={typography.label}>
        Dealership Contact / Instructions (optional)
      </Text>
      <TextInput
        style={styles.input}
        value={customerNotes}
        onChangeText={setCustomerNotes}
        placeholder="Sales advisor name or gate handover instructions"
        placeholderTextColor={theme.colors.textMuted}
      />

      <FareEstimateBox
        loading={loadingRules}
        breakdown={breakdown}
        isSignedIn={Boolean(userId)}
        onOpenFareGuide={onOpenFareGuide}
      />

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <Button
        title={userId ? "Submit Showroom Delivery" : "Sign In to Book"}
        variant="secondary"
        size="lg"
        icon="camera"
        loading={submitting}
        onPress={handleSubmit}
      />
    </SectionCard>
  );
}

function FareEstimateBox({
  loading,
  breakdown,
  isSignedIn,
  onOpenFareGuide
}: {
  loading: boolean;
  breakdown: FareBreakdown | null;
  isSignedIn: boolean;
  onOpenFareGuide: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.fareBox}>
      <View style={styles.rowBetween}>
        <View>
          <Text style={typography.label}>Upfront Estimate</Text>
          <Pressable onPress={onOpenFareGuide}>
            <Text style={styles.linkText}>View Pune Fare Chart</Text>
          </Pressable>
        </View>
        {loading ? (
          <ActivityIndicator size="small" color={theme.colors.primary} />
        ) : breakdown ? (
          <View style={styles.fareRight}>
            <Text style={styles.fareValue}>
              {BRAND_CONFIG.currencySymbol}
              {breakdown.estimatedTotalInr}
            </Text>
            <Pressable onPress={() => setExpanded((v) => !v)}>
              <Text style={styles.linkText}>
                {expanded ? "Hide Breakup" : "See Breakup"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <Text style={styles.fareUnavailable}>
            {isSignedIn
              ? "Enter distance for live estimate"
              : "Sign in to load Pune fare rules"}
          </Text>
        )}
      </View>

      {expanded && breakdown && (
        <View style={styles.breakupList}>
          <View style={styles.fareGridRow}>
            <Text style={typography.caption}>Base Fare</Text>
            <Text style={typography.caption}>
              {BRAND_CONFIG.currencySymbol}
              {breakdown.baseFareInr}
            </Text>
          </View>
          {breakdown.extraDistanceFeeInr > 0 && (
            <View style={styles.fareGridRow}>
              <Text style={typography.caption}>
                Distance &amp; Trip Factor
              </Text>
              <Text style={typography.caption}>
                {BRAND_CONFIG.currencySymbol}
                {breakdown.extraDistanceFeeInr}
              </Text>
            </View>
          )}
          {breakdown.showroomHandlingFeeInr > 0 && (
            <View style={styles.fareGridRow}>
              <Text style={typography.caption}>Showroom Handling Fee</Text>
              <Text style={typography.caption}>
                {BRAND_CONFIG.currencySymbol}
                {breakdown.showroomHandlingFeeInr}
              </Text>
            </View>
          )}
          {breakdown.nightSurchargeInr > 0 && (
            <View style={styles.fareGridRow}>
              <Text style={typography.caption}>Night Surcharge</Text>
              <Text style={typography.caption}>
                {BRAND_CONFIG.currencySymbol}
                {breakdown.nightSurchargeInr}
              </Text>
            </View>
          )}
        </View>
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
  wideGrid: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.spacing.lg
  },
  wideSideCol: {
    width: 340,
    gap: theme.spacing.md
  },
  wideMainCol: {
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
    gap: theme.spacing.sm
  },
  flex1: { flex: 1 },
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
  serviceSelector: {
    flexDirection: "row",
    gap: theme.spacing.md
  },
  serviceTab: {
    flex: 1,
    borderRadius: theme.radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    overflow: "hidden"
  },
  serviceTabActive: {
    borderColor: theme.colors.accent,
    borderWidth: 2,
    backgroundColor: theme.colors.accentSoft
  },
  serviceTabActiveSecondary: {
    borderColor: theme.colors.secondary,
    borderWidth: 2,
    backgroundColor: theme.colors.secondarySoft
  },
  serviceThumb: {
    width: "100%",
    height: 82
  },
  serviceTabBody: {
    padding: theme.spacing.md,
    gap: 4
  },
  serviceTabTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginTop: 2
  },
  serviceTabSub: {
    fontSize: 12,
    color: theme.colors.textSecondary
  },
  quickBlock: {
    gap: 6
  },
  chipScroll: {
    gap: 6
  },
  wrapChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6
  },
  miniChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceMuted
  },
  miniChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary
  },
  miniChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.colors.textPrimary
  },
  miniChipTextActive: {
    color: theme.colors.onDark
  },
  chipRow: {
    flexDirection: "row",
    gap: theme.spacing.sm
  },
  chip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: "center",
    backgroundColor: theme.colors.background
  },
  chipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  chipTextActive: {
    color: theme.colors.onDark
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14.5,
    color: theme.colors.textPrimary,
    backgroundColor: theme.colors.background
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md,
    paddingVertical: 4
  },
  fareBox: {
    marginTop: 4,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
    gap: theme.spacing.sm
  },
  fareRight: {
    alignItems: "flex-end"
  },
  fareValue: {
    fontSize: 20,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    color: theme.colors.accent
  },
  fareUnavailable: {
    flex: 1,
    textAlign: "right",
    fontSize: 12,
    color: theme.colors.textSecondary
  },
  breakupList: {
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    gap: 4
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
