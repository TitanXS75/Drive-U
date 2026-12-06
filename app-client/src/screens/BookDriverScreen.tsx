import React, { useEffect, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions
} from "react-native";
import {
  calculateEstimatedFare,
  driverForMyCarBookingSchema,
  type BookingTiming,
  type TripType
} from "@drivepro/shared";
import { FareEstimateBox } from "../components/FareEstimateBox";
import { AppIcon } from "../components/ui/AppIcon";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { SectionCard } from "../components/ui/SectionCard";
import { useClientApp } from "../context/ClientAppContext";
import {
  computePresetIso,
  DRIVE_TRAVEL_MODES,
  DRIVER_SPOKEN_LANGUAGES,
  DURATION_USAGE_OPTIONS,
  OUTSTATION_CORRIDORS,
  PUNE_POPULAR_HUBS,
  SCHEDULE_PRESETS,
  VEHICLE_BODY_TYPES
} from "../data/clientCatalog";
import { supabase } from "../lib/supabase";
import { theme, typography } from "../theme/tokens";
import type {
  DriverSpokenLanguage,
  SavedCar,
  TravelMode,
  VehicleBodyType
} from "../types/clientApp";

const AIRPORT_ADDRESS = "Pune International Airport (PNQ), Lohegaon";

export function BookDriverScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 840;

  const {
    userId,
    setBrowsingGuest,
    setActiveTab,
    setHomeSubTab,
    setBookingsSubTab,
    fareRules,
    loadingRules,
    appSettings,
    savedCars,
    savedAddresses,
    favouriteDrivers,
    activeBookingRoute,
    closeBookingRoute,
    bookingDraftPrefill,
    clearBookingPrefill,
    refreshLiveData
  } = useClientApp();

  const initialMode: TravelMode =
    activeBookingRoute?.travelMode ?? "in_city";
  const initialModeCfg =
    DRIVE_TRAVEL_MODES.find((m) => m.key === initialMode) ??
    DRIVE_TRAVEL_MODES[0];

  const primaryCar =
    savedCars.find((c) => c.isPrimary) ?? savedCars[0] ?? null;

  const [travelMode, setTravelMode] = useState<TravelMode>(initialMode);
  const [airportDirection, setAirportDirection] = useState<"to_pnq" | "from_pnq">(
    "to_pnq"
  );
  const [flightNumber, setFlightNumber] = useState("");
  const [tripType, setTripType] = useState<TripType>(
    initialModeCfg.defaultTripType
  );
  const [timing, setTiming] = useState<BookingTiming>(
    initialModeCfg.defaultTiming
  );
  const [schedulePreset, setSchedulePreset] = useState<string>("in_2h");
  const [pickupAddress, setPickupAddress] = useState("");
  const [destinationAddress, setDestinationAddress] = useState(
    initialModeCfg.suggestedDestination ?? ""
  );
  const [distanceKm, setDistanceKm] = useState("");
  const [transmissionPref, setTransmissionPref] = useState<
    "manual" | "automatic"
  >(primaryCar?.transmission ?? appSettings.defaultTransmission);
  const [isNightTrip, setIsNightTrip] = useState(
    initialModeCfg.defaultNightTrip
  );
  const [bookingForOther, setBookingForOther] = useState(false);
  const [otherContact, setOtherContact] = useState("");
  const [selectedCarLabel, setSelectedCarLabel] = useState<string | null>(
    primaryCar ? `${primaryCar.make} ${primaryCar.model}` : null
  );
  const [vehicleBodyType, setVehicleBodyType] =
    useState<VehicleBodyType>("sedan");
  const [driverLanguagePref, setDriverLanguagePref] =
    useState<DriverSpokenLanguage>(appSettings.preferredDriverLanguage);
  const [usageDuration, setUsageDuration] = useState<string>("Point-to-Point");
  const [petFriendly, setPetFriendly] = useState(false);
  const [preferredDriverName, setPreferredDriverName] = useState<string | null>(
    null
  );
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingDraftPrefill || bookingDraftPrefill.serviceType !== "driver_for_my_car") {
      return;
    }
    if (bookingDraftPrefill.travelMode) {
      applyTravelMode(bookingDraftPrefill.travelMode);
    }
    if (bookingDraftPrefill.pickupAddress) {
      setPickupAddress(bookingDraftPrefill.pickupAddress);
    }
    if (bookingDraftPrefill.destinationAddress) {
      setDestinationAddress(bookingDraftPrefill.destinationAddress);
    }
    if (bookingDraftPrefill.estimatedDistanceKm) {
      setDistanceKm(bookingDraftPrefill.estimatedDistanceKm);
    }
    if (bookingDraftPrefill.vehicleTransmission) {
      setTransmissionPref(bookingDraftPrefill.vehicleTransmission);
    }
    if (bookingDraftPrefill.vehicleMake) {
      setSelectedCarLabel(
        `${bookingDraftPrefill.vehicleMake} ${
          bookingDraftPrefill.vehicleModel ?? ""
        }`.trim()
      );
    }
    clearBookingPrefill();
  }, [bookingDraftPrefill, clearBookingPrefill]);

  function applyTravelMode(mode: TravelMode) {
    setTravelMode(mode);
    const cfg = DRIVE_TRAVEL_MODES.find((m) => m.key === mode);
    if (!cfg) return;
    setTripType(cfg.defaultTripType);
    setIsNightTrip(cfg.defaultNightTrip);
    setTiming(cfg.defaultTiming);
    if (mode === "airport") {
      if (airportDirection === "to_pnq") {
        setDestinationAddress(AIRPORT_ADDRESS);
      } else {
        setPickupAddress(AIRPORT_ADDRESS);
      }
    }
  }

  function handleAirportDirection(dir: "to_pnq" | "from_pnq") {
    setAirportDirection(dir);
    if (dir === "to_pnq") {
      setDestinationAddress(AIRPORT_ADDRESS);
      if (pickupAddress === AIRPORT_ADDRESS) setPickupAddress("");
    } else {
      setPickupAddress(AIRPORT_ADDRESS);
      if (destinationAddress === AIRPORT_ADDRESS) setDestinationAddress("");
    }
  }

  function applyCar(car: SavedCar) {
    setSelectedCarLabel(`${car.make} ${car.model}`.trim());
    setTransmissionPref(car.transmission);
  }

  const activeRule = useMemo(
    () => fareRules.find((r) => r.service_type === "driver_for_my_car") ?? null,
    [fareRules]
  );

  const currentModeConfig =
    DRIVE_TRAVEL_MODES.find((m) => m.key === travelMode) ??
    DRIVE_TRAVEL_MODES[0];

  const parsedKm = Number.parseFloat(distanceKm);
  const breakdown = useMemo(() => {
    if (!activeRule || !Number.isFinite(parsedKm) || parsedKm <= 0) return null;
    return calculateEstimatedFare(activeRule, {
      serviceType: "driver_for_my_car",
      distanceKm: parsedKm,
      tripType,
      isNightTrip
    });
  }, [activeRule, parsedKm, tripType, isNightTrip]);

  async function handleSubmit() {
    setError(null);
    if (!userId) {
      setBrowsingGuest(false);
      return;
    }

    const scheduledIso =
      timing === "scheduled" ? computePresetIso(schedulePreset) : null;

    const noteParts = [
      `Mode: ${currentModeConfig.title}`,
      usageDuration !== "Point-to-Point" ? `Duration: ${usageDuration}` : null,
      `Car Type: ${vehicleBodyType}`,
      `Transmission: ${transmissionPref}`,
      selectedCarLabel ? `Car: ${selectedCarLabel}` : null,
      driverLanguagePref !== "any"
        ? `Driver Language: ${driverLanguagePref}`
        : null,
      preferredDriverName ? `Preferred Driver: ${preferredDriverName}` : null,
      petFriendly ? "Pet-friendly ride requested" : null,
      travelMode === "airport" && flightNumber.trim()
        ? `Flight: ${flightNumber.trim()}`
        : null,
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
        await refreshLiveData();
        closeBookingRoute();
        setBookingsSubTab(timing === "scheduled" ? "scheduled" : "active");
        setActiveTab("bookings");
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
    <View style={styles.root}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
          onPress={closeBookingRoute}
          style={({ pressed }) => [
            styles.backBtn,
            pressed && { opacity: 0.75 }
          ]}
        >
          <AppIcon
            name="arrow-back"
            size={20}
            color={theme.colors.textPrimary}
          />
        </Pressable>
        <View style={styles.flex1}>
          <Text style={typography.title}>Driver for My Car</Text>
          <Text style={typography.caption}>{currentModeConfig.subtitle}</Text>
        </View>
        <Badge label={currentModeConfig.badge} tone="accent" />
      </View>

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
        >
          {/* Travel Mode Switcher */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.modeScroll}
          >
            {DRIVE_TRAVEL_MODES.map((m) => {
              const active = m.key === travelMode;
              return (
                <Pressable
                  key={m.key}
                  onPress={() => applyTravelMode(m.key)}
                  style={[styles.modePill, active && styles.modePillActive]}
                >
                  <AppIcon
                    name={m.icon}
                    size={15}
                    color={
                      active ? theme.colors.onDark : theme.colors.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.modePillText,
                      active && styles.modePillTextActive
                    ]}
                  >
                    {m.title}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={isWide ? styles.wideGrid : styles.stack}>
            {/* Route & Mode Details */}
            <View style={isWide ? styles.wideCol : styles.stack}>
              {travelMode === "airport" && (
                <SectionCard tone="warm">
                  <Text style={typography.sectionTitle}>
                    Airport Transfer Setup
                  </Text>
                  <View style={styles.chipRow}>
                    <Pressable
                      onPress={() => handleAirportDirection("to_pnq")}
                      style={[
                        styles.chip,
                        airportDirection === "to_pnq" && styles.chipActive
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          airportDirection === "to_pnq" && styles.chipTextActive
                        ]}
                      >
                        Drop to Airport
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleAirportDirection("from_pnq")}
                      style={[
                        styles.chip,
                        airportDirection === "from_pnq" && styles.chipActive
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          airportDirection === "from_pnq" &&
                            styles.chipTextActive
                        ]}
                      >
                        Pickup from Airport
                      </Text>
                    </Pressable>
                  </View>
                  <Text style={typography.label}>
                    Flight Number / Arrival Gate (optional)
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={flightNumber}
                    onChangeText={setFlightNumber}
                    placeholder="e.g. 6E 534 · Terminal 1"
                    placeholderTextColor={theme.colors.textMuted}
                  />
                </SectionCard>
              )}

              {travelMode === "outstation" && (
                <SectionCard tone="warm">
                  <Text style={typography.sectionTitle}>
                    Popular Outstation Corridors
                  </Text>
                  <Text style={typography.caption}>
                    Tap a corridor to pre-fill destination and typical highway
                    distance, or enter any city below.
                  </Text>
                  <View style={styles.wrapChips}>
                    {OUTSTATION_CORRIDORS.map((c) => (
                      <Pressable
                        key={c.label}
                        onPress={() => {
                          setDestinationAddress(c.destination);
                          setDistanceKm(c.approxKm);
                        }}
                        style={styles.miniChip}
                      >
                        <Text style={styles.miniChipText}>
                          {c.label} (~{c.approxKm} km)
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </SectionCard>
              )}

              <SectionCard>
                <Text style={typography.sectionTitle}>Route &amp; Schedule</Text>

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
                      style={[
                        styles.chip,
                        tripType === opt.key && styles.chipActive
                      ]}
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
                      style={[
                        styles.chip,
                        timing === opt.key && styles.chipActive
                      ]}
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
                            style={[
                              styles.miniChip,
                              active && styles.miniChipActive
                            ]}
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
                      <Text style={styles.miniChipText}>
                        Saved: {addr.label}
                      </Text>
                    </Pressable>
                  ))}
                  {PUNE_POPULAR_HUBS.map((hub) => (
                    <Pressable
                      key={`pu-hub-${hub.label}`}
                      onPress={() => setPickupAddress(hub.address)}
                      style={styles.miniChip}
                    >
                      <Text style={styles.miniChipText}>{hub.label}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
                <TextInput
                  style={styles.input}
                  value={pickupAddress}
                  onChangeText={setPickupAddress}
                  placeholder="e.g. Wakad, Pune"
                  placeholderTextColor={theme.colors.textMuted}
                />

                <Text style={typography.label}>Destination Address</Text>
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
                      <Text style={styles.miniChipText}>
                        Saved: {addr.label}
                      </Text>
                    </Pressable>
                  ))}
                  {PUNE_POPULAR_HUBS.map((hub) => (
                    <Pressable
                      key={`dr-hub-${hub.label}`}
                      onPress={() => setDestinationAddress(hub.address)}
                      style={styles.miniChip}
                    >
                      <Text style={styles.miniChipText}>{hub.label}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
                <TextInput
                  style={styles.input}
                  value={destinationAddress}
                  onChangeText={setDestinationAddress}
                  placeholder="e.g. Koregaon Park, Pune"
                  placeholderTextColor={theme.colors.textMuted}
                />

                {(tripType === "round_trip" ||
                  travelMode === "outstation") && (
                  <View style={styles.quickBlock}>
                    <Text style={typography.label}>
                      Estimated Usage Package
                    </Text>
                    <View style={styles.wrapChips}>
                      {DURATION_USAGE_OPTIONS.map((opt) => {
                        const active = usageDuration === opt;
                        return (
                          <Pressable
                            key={opt}
                            onPress={() => setUsageDuration(opt)}
                            style={[
                              styles.miniChip,
                              active && styles.miniChipActive
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniChipText,
                                active && styles.miniChipTextActive
                              ]}
                            >
                              {opt}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}

                <Text style={typography.label}>Estimated Distance (km)</Text>
                <TextInput
                  style={styles.input}
                  value={distanceKm}
                  onChangeText={setDistanceKm}
                  placeholder="e.g. 22"
                  placeholderTextColor={theme.colors.textMuted}
                  keyboardType="decimal-pad"
                />
              </SectionCard>
            </View>

            {/* Vehicle, Preferences & Fare */}
            <View style={isWide ? styles.wideCol : styles.stack}>
              <SectionCard>
                <Text style={typography.sectionTitle}>
                  Vehicle &amp; Preferences
                </Text>

                {savedCars.length > 0 && (
                  <View style={styles.quickBlock}>
                    <Text style={typography.caption}>
                      Select from My Garage
                    </Text>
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
                            style={[
                              styles.miniChip,
                              active && styles.miniChipActive
                            ]}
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

                <Text style={typography.label}>Car Type</Text>
                <View style={styles.wrapChips}>
                  {VEHICLE_BODY_TYPES.map((vt) => {
                    const active = vehicleBodyType === vt.key;
                    return (
                      <Pressable
                        key={vt.key}
                        onPress={() => setVehicleBodyType(vt.key)}
                        style={[
                          styles.miniChip,
                          active && styles.miniChipActive
                        ]}
                      >
                        <Text
                          style={[
                            styles.miniChipText,
                            active && styles.miniChipTextActive
                          ]}
                        >
                          {vt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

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
                        {tx === "manual" ? "Manual" : "Automatic"}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={typography.label}>
                  Driver Spoken Language Preference
                </Text>
                <View style={styles.wrapChips}>
                  {DRIVER_SPOKEN_LANGUAGES.map((lang) => {
                    const active = driverLanguagePref === lang.key;
                    return (
                      <Pressable
                        key={lang.key}
                        onPress={() => setDriverLanguagePref(lang.key)}
                        style={[
                          styles.miniChip,
                          active && styles.miniChipActive
                        ]}
                      >
                        <Text
                          style={[
                            styles.miniChipText,
                            active && styles.miniChipTextActive
                          ]}
                        >
                          {lang.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {favouriteDrivers.length > 0 && (
                  <View style={styles.quickBlock}>
                    <Text style={typography.label}>
                      Request a Favourite Driver (optional)
                    </Text>
                    <View style={styles.wrapChips}>
                      {favouriteDrivers.map((drv) => {
                        const active = preferredDriverName === drv.fullName;
                        return (
                          <Pressable
                            key={drv.id}
                            onPress={() =>
                              setPreferredDriverName(
                                active ? null : drv.fullName
                              )
                            }
                            style={[
                              styles.miniChip,
                              active && styles.miniChipActive
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniChipText,
                                active && styles.miniChipTextActive
                              ]}
                            >
                              {drv.fullName}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}

                <View style={styles.toggleRow}>
                  <View style={styles.flex1}>
                    <Text style={typography.label}>Pet on Board</Text>
                    <Text style={typography.caption}>
                      Notifies dispatch to assign a pet-comfortable driver
                    </Text>
                  </View>
                  <Switch
                    value={petFriendly}
                    onValueChange={setPetFriendly}
                  />
                </View>

                <View style={styles.toggleRow}>
                  <View style={styles.flex1}>
                    <Text style={typography.label}>Night Trip Window</Text>
                    <Text style={typography.caption}>
                      Applies night surcharge when travelling late hours
                    </Text>
                  </View>
                  <Switch
                    value={isNightTrip}
                    onValueChange={setIsNightTrip}
                  />
                </View>

                <View style={styles.toggleRow}>
                  <View style={styles.flex1}>
                    <Text style={typography.label}>
                      Booking for Someone Else
                    </Text>
                    <Text style={typography.caption}>
                      Add passenger name &amp; contact for the driver
                    </Text>
                  </View>
                  <Switch
                    value={bookingForOther}
                    onValueChange={setBookingForOther}
                  />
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

                <Text style={typography.label}>
                  Driver Instructions (optional)
                </Text>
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
                  onOpenFareGuide={() => {
                    closeBookingRoute();
                    setHomeSubTab("fares");
                    setActiveTab("home");
                  }}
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
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.card
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center"
  },
  flex1: { flex: 1 },
  scrollBody: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl
  },
  scrollBodyMobile: {
    paddingBottom: 48
  },
  modeScroll: {
    gap: theme.spacing.sm,
    paddingBottom: 2
  },
  modePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card
  },
  modePillActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary
  },
  modePillText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  modePillTextActive: {
    color: theme.colors.onDark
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
  quickBlock: { gap: 6 },
  chipScroll: { gap: 6 },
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
