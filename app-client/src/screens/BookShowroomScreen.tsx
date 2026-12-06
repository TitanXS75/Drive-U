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
  showroomDeliveryBookingSchema
} from "@drivepro/shared";
import { FareEstimateBox } from "../components/FareEstimateBox";
import { AppIcon } from "../components/ui/AppIcon";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { SectionCard } from "../components/ui/SectionCard";
import { useClientApp } from "../context/ClientAppContext";
import { computePresetIso, SCHEDULE_PRESETS } from "../data/clientCatalog";
import { supabase } from "../lib/supabase";
import { theme, typography } from "../theme/tokens";

export function BookShowroomScreen() {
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
    savedCars,
    savedAddresses,
    closeBookingRoute,
    bookingDraftPrefill,
    clearBookingPrefill,
    refreshLiveData
  } = useClientApp();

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
    if (
      !bookingDraftPrefill ||
      bookingDraftPrefill.serviceType !== "showroom_delivery"
    ) {
      return;
    }
    if (bookingDraftPrefill.showroomName) {
      setShowroomName(bookingDraftPrefill.showroomName);
    }
    if (bookingDraftPrefill.pickupAddress) {
      setPickupAddress(bookingDraftPrefill.pickupAddress);
    }
    if (bookingDraftPrefill.destinationAddress) {
      setDestinationAddress(bookingDraftPrefill.destinationAddress);
    }
    if (bookingDraftPrefill.vehicleMake) {
      setVehicleMake(bookingDraftPrefill.vehicleMake);
    }
    if (bookingDraftPrefill.vehicleModel) {
      setVehicleModel(bookingDraftPrefill.vehicleModel);
    }
    if (bookingDraftPrefill.vehicleTransmission) {
      setTransmission(bookingDraftPrefill.vehicleTransmission);
    }
    if (bookingDraftPrefill.estimatedDistanceKm) {
      setDistanceKm(bookingDraftPrefill.estimatedDistanceKm);
    }
    clearBookingPrefill();
  }, [bookingDraftPrefill, clearBookingPrefill]);

  const activeRule = useMemo(
    () =>
      fareRules.find((r) => r.service_type === "showroom_delivery") ?? null,
    [fareRules]
  );

  const parsedKm = Number.parseFloat(distanceKm);
  const breakdown = useMemo(() => {
    if (!activeRule || !Number.isFinite(parsedKm) || parsedKm <= 0) return null;
    return calculateEstimatedFare(activeRule, {
      serviceType: "showroom_delivery",
      distanceKm: parsedKm,
      isNightTrip
    });
  }, [activeRule, parsedKm, isNightTrip]);

  async function handleSubmit() {
    setError(null);
    if (!userId) {
      setBrowsingGuest(false);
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
        await refreshLiveData();
        closeBookingRoute();
        setBookingsSubTab("scheduled");
        setActiveTab("bookings");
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
          <Text style={typography.title}>Showroom Delivery</Text>
          <Text style={typography.caption}>
            Photo-verified dealership collection &amp; doorstep handover
          </Text>
        </View>
        <Badge label="Photo Handover" tone="secondary" />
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
          <SectionCard tone="warm">
            <Text style={typography.label}>How Showroom Delivery Works</Text>
            <View style={styles.stepStrip}>
              <Text style={typography.caption}>
                1. Driver inspects car &amp; captures collection photos at
                showroom
              </Text>
              <Text style={typography.caption}>
                2. Supervised drive to your Pune delivery address
              </Text>
              <Text style={typography.caption}>
                3. Delivery photos &amp; handover notes visible in Bookings
              </Text>
            </View>
          </SectionCard>

          <View style={isWide ? styles.wideGrid : styles.stack}>
            <View style={isWide ? styles.wideCol : styles.stack}>
              <SectionCard>
                <Text style={typography.sectionTitle}>
                  Showroom &amp; Delivery Route
                </Text>

                <Text style={typography.label}>
                  Showroom / Dealership Name
                </Text>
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
                        <Text style={styles.miniChipText}>
                          Deliver to: {addr.label}
                        </Text>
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

                <Text style={typography.label}>Preferred Delivery Slot</Text>
                <View style={styles.wrapChips}>
                  {SCHEDULE_PRESETS.map((p) => {
                    const active = schedulePreset === p.key;
                    return (
                      <Pressable
                        key={`sr-${p.key}`}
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

                <Text style={typography.label}>Estimated Distance (km)</Text>
                <TextInput
                  style={styles.input}
                  value={distanceKm}
                  onChangeText={setDistanceKm}
                  placeholder="e.g. 15"
                  placeholderTextColor={theme.colors.textMuted}
                  keyboardType="decimal-pad"
                />
              </SectionCard>
            </View>

            <View style={isWide ? styles.wideCol : styles.stack}>
              <SectionCard>
                <Text style={typography.sectionTitle}>
                  New Vehicle Details
                </Text>

                {savedCars.length > 0 && (
                  <View style={styles.quickBlock}>
                    <Text style={typography.caption}>
                      Quick-fill from Garage
                    </Text>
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
                      style={[
                        styles.chip,
                        transmission === tx && styles.chipActive
                      ]}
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

                <View style={styles.toggleRow}>
                  <View style={styles.flex1}>
                    <Text style={typography.label}>Night Delivery Window</Text>
                    <Text style={typography.caption}>
                      Applies night surcharge if scheduled late
                    </Text>
                  </View>
                  <Switch
                    value={isNightTrip}
                    onValueChange={setIsNightTrip}
                  />
                </View>

                <Text style={typography.label}>
                  Variant / VIN / Gate Pass Ref (optional)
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
                  title={
                    userId ? "Submit Showroom Delivery" : "Sign In to Book"
                  }
                  variant="secondary"
                  size="lg"
                  icon="camera"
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
  stepStrip: {
    gap: 4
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
  rowGap: {
    flexDirection: "row",
    gap: theme.spacing.sm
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
