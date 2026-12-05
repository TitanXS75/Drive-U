import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import {
  BRAND_CONFIG,
  calculateEstimatedFare,
  type BookingTiming,
  type FareRule,
  type ServiceType,
  type TripType
} from "@drivepro/shared";
import { supabase } from "../lib/supabase";
import { theme } from "../theme/tokens";

interface HomeScreenProps {
  userId: string | null;
  onBookingCreated: () => void;
  onRequireLogin: () => void;
}

export function HomeScreen({
  userId,
  onBookingCreated,
  onRequireLogin
}: HomeScreenProps) {
  const [selectedService, setSelectedService] =
    useState<ServiceType>("driver_for_my_car");
  const [fareRules, setFareRules] = useState<FareRule[]>([]);
  const [loadingRules, setLoadingRules] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadRules() {
      setLoadingRules(true);
      try {
        const { data } = await supabase
          .from("fare_rules")
          .select("*")
          .eq("is_active", true);
        if (active && Array.isArray(data)) {
          setFareRules(data as FareRule[]);
        }
      } catch {
        // Keep empty if backend is unreachable; UI displays honest unavailable state
      } finally {
        if (active) setLoadingRules(false);
      }
    }
    loadRules();
    return () => {
      active = false;
    };
  }, []);

  const activeRule = useMemo(
    () => fareRules.find((r) => r.service_type === selectedService) ?? null,
    [fareRules, selectedService]
  );

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.cityLabel}>
            {BRAND_CONFIG.defaultCity} · {BRAND_CONFIG.appName}
          </Text>
          <Text style={styles.heading}>Choose a service</Text>
          <Text style={styles.subheading}>
            Driver for My Car and Showroom Delivery use separate checklists and
            booking details.
          </Text>
        </View>

        <View style={styles.serviceSelector}>
          <Pressable
            style={[
              styles.serviceTab,
              selectedService === "driver_for_my_car" && styles.serviceTabActive
            ]}
            onPress={() => setSelectedService("driver_for_my_car")}
          >
            <Image
              source={require("../../assets/images/driver-cockpit.jpg")}
              style={styles.serviceThumb}
              resizeMode="cover"
            />
            <View style={styles.serviceTabBody}>
              <Text
                style={[
                  styles.serviceTabTitle,
                  selectedService === "driver_for_my_car" &&
                    styles.serviceTabTitleActive
                ]}
              >
                Driver for My Car
              </Text>
              <Text style={styles.serviceTabSub}>One-way or round trip</Text>
            </View>
          </Pressable>

          <Pressable
            style={[
              styles.serviceTab,
              selectedService === "showroom_delivery" && styles.serviceTabActive
            ]}
            onPress={() => setSelectedService("showroom_delivery")}
          >
            <Image
              source={require("../../assets/images/showroom-handover.jpg")}
              style={styles.serviceThumb}
              resizeMode="cover"
            />
            <View style={styles.serviceTabBody}>
              <Text
                style={[
                  styles.serviceTabTitle,
                  selectedService === "showroom_delivery" &&
                    styles.serviceTabTitleActive
                ]}
              >
                Showroom Delivery
              </Text>
              <Text style={styles.serviceTabSub}>New car dealership handover</Text>
            </View>
          </Pressable>
        </View>

        {selectedService === "driver_for_my_car" ? (
          <DriverForMyCarForm
            userId={userId}
            fareRule={activeRule}
            loadingRules={loadingRules}
            onBookingCreated={onBookingCreated}
            onRequireLogin={onRequireLogin}
          />
        ) : (
          <ShowroomDeliveryForm
            userId={userId}
            fareRule={activeRule}
            loadingRules={loadingRules}
            onBookingCreated={onBookingCreated}
            onRequireLogin={onRequireLogin}
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

interface FormProps {
  userId: string | null;
  fareRule: FareRule | null;
  loadingRules: boolean;
  onBookingCreated: () => void;
  onRequireLogin: () => void;
}

function DriverForMyCarForm({
  userId,
  fareRule,
  loadingRules,
  onBookingCreated,
  onRequireLogin
}: FormProps) {
  const [tripType, setTripType] = useState<TripType>("one_way");
  const [timing, setTiming] = useState<BookingTiming>("immediate");
  const [pickupAddress, setPickupAddress] = useState("");
  const [destinationAddress, setDestinationAddress] = useState("");
  const [distanceKm, setDistanceKm] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedKm = Number.parseFloat(distanceKm);
  const breakdown = useMemo(() => {
    if (!fareRule || !Number.isFinite(parsedKm) || parsedKm <= 0) return null;
    return calculateEstimatedFare(fareRule, {
      serviceType: "driver_for_my_car",
      distanceKm: parsedKm,
      tripType
    });
  }, [fareRule, parsedKm, tripType]);

  async function handleSubmit() {
    setError(null);
    if (!userId) {
      onRequireLogin();
      return;
    }
    if (!pickupAddress.trim() || !destinationAddress.trim()) {
      setError("Enter both pickup and destination addresses.");
      return;
    }
    if (!Number.isFinite(parsedKm) || parsedKm <= 0) {
      setError("Enter a valid estimated distance in km.");
      return;
    }
    if (!breakdown) {
      setError("Active Pune fare rules are not loaded. Try again later.");
      return;
    }

    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from("bookings").insert({
        customer_id: userId,
        service_type: "driver_for_my_car",
        trip_type: tripType,
        booking_timing: timing,
        pickup_address: pickupAddress.trim(),
        destination_address: destinationAddress.trim(),
        estimated_distance_km: parsedKm,
        customer_notes: notes.trim() || null,
        estimated_fare_inr: breakdown.estimatedTotalInr
      });

      if (insertError) {
        setError(insertError.message);
      } else {
        onBookingCreated();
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
    <View style={styles.formCard}>
      <Text style={styles.formTitle}>Driver for My Car</Text>

      <View style={styles.chipRow}>
        <Pressable
          style={[styles.chip, tripType === "one_way" && styles.chipActive]}
          onPress={() => setTripType("one_way")}
        >
          <Text
            style={[
              styles.chipText,
              tripType === "one_way" && styles.chipTextActive
            ]}
          >
            One-Way
          </Text>
        </Pressable>
        <Pressable
          style={[styles.chip, tripType === "round_trip" && styles.chipActive]}
          onPress={() => setTripType("round_trip")}
        >
          <Text
            style={[
              styles.chipText,
              tripType === "round_trip" && styles.chipTextActive
            ]}
          >
            Round Trip
          </Text>
        </Pressable>
      </View>

      <View style={styles.chipRow}>
        <Pressable
          style={[styles.chip, timing === "immediate" && styles.chipActive]}
          onPress={() => setTiming("immediate")}
        >
          <Text
            style={[
              styles.chipText,
              timing === "immediate" && styles.chipTextActive
            ]}
          >
            Immediate
          </Text>
        </Pressable>
        <Pressable
          style={[styles.chip, timing === "scheduled" && styles.chipActive]}
          onPress={() => setTiming("scheduled")}
        >
          <Text
            style={[
              styles.chipText,
              timing === "scheduled" && styles.chipTextActive
            ]}
          >
            Scheduled
          </Text>
        </Pressable>
      </View>

      <Text style={styles.label}>Pickup Address</Text>
      <TextInput
        style={styles.input}
        value={pickupAddress}
        onChangeText={setPickupAddress}
        placeholder="e.g. Wakad, Pune"
        placeholderTextColor={theme.colors.textSecondary}
      />

      <Text style={styles.label}>Destination Address</Text>
      <TextInput
        style={styles.input}
        value={destinationAddress}
        onChangeText={setDestinationAddress}
        placeholder="e.g. Pune Airport, Lohegaon"
        placeholderTextColor={theme.colors.textSecondary}
      />

      <Text style={styles.label}>Estimated Distance (km)</Text>
      <TextInput
        style={styles.input}
        value={distanceKm}
        onChangeText={setDistanceKm}
        placeholder="e.g. 22"
        placeholderTextColor={theme.colors.textSecondary}
        keyboardType="decimal-pad"
      />

      <Text style={styles.label}>Notes for Driver (optional)</Text>
      <TextInput
        style={styles.input}
        value={notes}
        onChangeText={setNotes}
        placeholder="Transmission or parking instructions"
        placeholderTextColor={theme.colors.textSecondary}
      />

      <FareEstimateBox
        loading={loadingRules}
        estimatedTotalInr={breakdown?.estimatedTotalInr ?? null}
      />

      {error && <Text style={styles.errorText}>{error}</Text>}

      <Pressable
        style={[styles.submitBtn, submitting && styles.btnDisabled]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color={theme.colors.onDark} />
        ) : (
          <Text style={styles.submitBtnText}>
            {userId ? "Submit Driver Request" : "Sign In to Book"}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

function ShowroomDeliveryForm({
  userId,
  fareRule,
  loadingRules,
  onBookingCreated,
  onRequireLogin
}: FormProps) {
  const [showroomName, setShowroomName] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [destinationAddress, setDestinationAddress] = useState("");
  const [vehicleMake, setVehicleMake] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [transmission, setTransmission] = useState<"manual" | "automatic">(
    "automatic"
  );
  const [distanceKm, setDistanceKm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedKm = Number.parseFloat(distanceKm);
  const breakdown = useMemo(() => {
    if (!fareRule || !Number.isFinite(parsedKm) || parsedKm <= 0) return null;
    return calculateEstimatedFare(fareRule, {
      serviceType: "showroom_delivery",
      distanceKm: parsedKm
    });
  }, [fareRule, parsedKm]);

  async function handleSubmit() {
    setError(null);
    if (!userId) {
      onRequireLogin();
      return;
    }
    if (
      !showroomName.trim() ||
      !pickupAddress.trim() ||
      !destinationAddress.trim() ||
      !vehicleMake.trim() ||
      !vehicleModel.trim()
    ) {
      setError("Complete showroom, delivery address, and vehicle details.");
      return;
    }
    if (!Number.isFinite(parsedKm) || parsedKm <= 0) {
      setError("Enter a valid estimated distance in km.");
      return;
    }
    if (!breakdown) {
      setError("Active Pune fare rules are not loaded. Try again later.");
      return;
    }

    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from("bookings").insert({
        customer_id: userId,
        service_type: "showroom_delivery",
        booking_timing: "scheduled",
        showroom_name: showroomName.trim(),
        pickup_address: pickupAddress.trim(),
        destination_address: destinationAddress.trim(),
        vehicle_make: vehicleMake.trim(),
        vehicle_model: vehicleModel.trim(),
        vehicle_transmission: transmission,
        estimated_distance_km: parsedKm,
        estimated_fare_inr: breakdown.estimatedTotalInr
      });

      if (insertError) {
        setError(insertError.message);
      } else {
        onBookingCreated();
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
    <View style={styles.formCard}>
      <Text style={styles.formTitle}>New Vehicle Showroom Delivery</Text>

      <Text style={styles.label}>Showroom / Dealership Name</Text>
      <TextInput
        style={styles.input}
        value={showroomName}
        onChangeText={setShowroomName}
        placeholder="e.g. Dealership Name, Baner"
        placeholderTextColor={theme.colors.textSecondary}
      />

      <Text style={styles.label}>Showroom Address</Text>
      <TextInput
        style={styles.input}
        value={pickupAddress}
        onChangeText={setPickupAddress}
        placeholder="Dealership pickup address"
        placeholderTextColor={theme.colors.textSecondary}
      />

      <Text style={styles.label}>Delivery Address</Text>
      <TextInput
        style={styles.input}
        value={destinationAddress}
        onChangeText={setDestinationAddress}
        placeholder="Home or office delivery address"
        placeholderTextColor={theme.colors.textSecondary}
      />

      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.label}>Vehicle Make</Text>
          <TextInput
            style={styles.input}
            value={vehicleMake}
            onChangeText={setVehicleMake}
            placeholder="Make"
            placeholderTextColor={theme.colors.textSecondary}
          />
        </View>
        <View style={styles.half}>
          <Text style={styles.label}>Vehicle Model</Text>
          <TextInput
            style={styles.input}
            value={vehicleModel}
            onChangeText={setVehicleModel}
            placeholder="Model"
            placeholderTextColor={theme.colors.textSecondary}
          />
        </View>
      </View>

      <Text style={styles.label}>Transmission</Text>
      <View style={styles.chipRow}>
        <Pressable
          style={[
            styles.chip,
            transmission === "automatic" && styles.chipActive
          ]}
          onPress={() => setTransmission("automatic")}
        >
          <Text
            style={[
              styles.chipText,
              transmission === "automatic" && styles.chipTextActive
            ]}
          >
            Automatic
          </Text>
        </Pressable>
        <Pressable
          style={[styles.chip, transmission === "manual" && styles.chipActive]}
          onPress={() => setTransmission("manual")}
        >
          <Text
            style={[
              styles.chipText,
              transmission === "manual" && styles.chipTextActive
            ]}
          >
            Manual
          </Text>
        </Pressable>
      </View>

      <Text style={styles.label}>Estimated Distance (km)</Text>
      <TextInput
        style={styles.input}
        value={distanceKm}
        onChangeText={setDistanceKm}
        placeholder="e.g. 15"
        placeholderTextColor={theme.colors.textSecondary}
        keyboardType="decimal-pad"
      />

      <FareEstimateBox
        loading={loadingRules}
        estimatedTotalInr={breakdown?.estimatedTotalInr ?? null}
      />

      {error && <Text style={styles.errorText}>{error}</Text>}

      <Pressable
        style={[styles.submitBtn, styles.submitBtnSecondary, submitting && styles.btnDisabled]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color={theme.colors.onDark} />
        ) : (
          <Text style={styles.submitBtnText}>
            {userId ? "Submit Showroom Delivery" : "Sign In to Book"}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

function FareEstimateBox({
  loading,
  estimatedTotalInr
}: {
  loading: boolean;
  estimatedTotalInr: number | null;
}) {
  return (
    <View style={styles.fareBox}>
      <Text style={styles.fareLabel}>Upfront Estimate</Text>
      {loading ? (
        <ActivityIndicator size="small" color={theme.colors.primary} />
      ) : estimatedTotalInr !== null ? (
        <Text style={styles.fareValue}>
          {BRAND_CONFIG.currencySymbol}
          {estimatedTotalInr}
        </Text>
      ) : (
        <Text style={styles.fareUnavailable}>
          Enter distance after connecting active Pune fare rules
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    padding: theme.spacing.xl,
    gap: theme.spacing.lg
  },
  header: {
    gap: 4
  },
  cityLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.colors.accent
  },
  heading: {
    fontSize: 26,
    fontWeight: "700",
    color: theme.colors.primary
  },
  subheading: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.textSecondary
  },
  serviceSelector: {
    flexDirection: "row",
    gap: theme.spacing.md
  },
  serviceTab: {
    flex: 1,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    overflow: "hidden"
  },
  serviceThumb: {
    width: "100%",
    height: 82
  },
  serviceTabBody: {
    padding: theme.spacing.md,
    gap: 2
  },
  serviceTabActive: {
    borderColor: theme.colors.accent,
    borderWidth: 2,
    backgroundColor: theme.colors.accentSoft
  },
  serviceTabTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.textSecondary
  },
  serviceTabTitleActive: {
    color: theme.colors.primary
  },
  serviceTabSub: {
    fontSize: 12,
    color: theme.colors.textSecondary
  },
  formCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
    gap: theme.spacing.md
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.primary
  },
  chipRow: {
    flexDirection: "row",
    gap: theme.spacing.sm
  },
  chip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: "center"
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
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.textPrimary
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
  row: {
    flexDirection: "row",
    gap: theme.spacing.md
  },
  half: {
    flex: 1,
    gap: 6
  },
  fareBox: {
    marginTop: 4,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10
  },
  fareLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.textPrimary
  },
  fareValue: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.accent
  },
  fareUnavailable: {
    flex: 1,
    textAlign: "right",
    fontSize: 12,
    color: theme.colors.textSecondary
  },
  errorText: {
    color: theme.colors.danger,
    fontSize: 13
  },
  submitBtn: {
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radius.md,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center"
  },
  submitBtnSecondary: {
    backgroundColor: theme.colors.secondary
  },
  btnDisabled: {
    opacity: 0.6
  },
  submitBtnText: {
    color: theme.colors.onDark,
    fontSize: 15,
    fontWeight: "700"
  }
});
