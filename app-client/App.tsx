import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
  BRAND_CONFIG,
  DESIGN_TOKENS,
  calculateEstimatedFare,
  type FareRule,
  type ServiceType
} from "@drivepro/shared";

const DEFAULT_MY_CAR_RULE: FareRule = {
  id: "preview-my-car",
  city: "Pune",
  service_type: "driver_for_my_car",
  base_fare_inr: 350,
  base_distance_km: 10,
  per_km_rate_inr: 20,
  round_trip_multiplier: 1.8,
  showroom_handling_fee_inr: 0,
  night_surcharge_inr: 150,
  minimum_fare_inr: 350,
  is_active: true,
  updated_at: new Date().toISOString()
};

const DEFAULT_SHOWROOM_RULE: FareRule = {
  id: "preview-showroom",
  city: "Pune",
  service_type: "showroom_delivery",
  base_fare_inr: 500,
  base_distance_km: 10,
  per_km_rate_inr: 25,
  round_trip_multiplier: 1,
  showroom_handling_fee_inr: 250,
  night_surcharge_inr: 200,
  minimum_fare_inr: 650,
  is_active: true,
  updated_at: new Date().toISOString()
};

export default function App() {
  const [selectedService, setSelectedService] = useState<ServiceType>("driver_for_my_car");

  const activeRule =
    selectedService === "driver_for_my_car" ? DEFAULT_MY_CAR_RULE : DEFAULT_SHOWROOM_RULE;
  const estimate = calculateEstimatedFare(activeRule, {
    serviceType: selectedService,
    distanceKm: 15,
    tripType: "one_way"
  });

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.brand}>{BRAND_CONFIG.appName}</Text>
          <Text style={styles.subtitle}>
            {BRAND_CONFIG.defaultCity} · Customer App (iOS & Android)
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose a Service</Text>

            <Pressable
              style={[
                styles.card,
                selectedService === "driver_for_my_car" && styles.cardSelectedGreen
              ]}
              onPress={() => setSelectedService("driver_for_my_car")}
            >
              <Text style={styles.cardTitle}>1. Driver for My Car</Text>
              <Text style={styles.cardDesc}>
                Book a verified driver for your own car — one-way or round trip, immediate or
                scheduled.
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.card,
                selectedService === "showroom_delivery" && styles.cardSelectedBlue
              ]}
              onPress={() => setSelectedService("showroom_delivery")}
            >
              <Text style={styles.cardTitle}>2. New Vehicle Showroom Delivery</Text>
              <Text style={styles.cardDesc}>
                Driver collects your newly purchased vehicle from the showroom with collection &
                delivery photos.
              </Text>
            </Pressable>
          </View>

          <View style={styles.estimateBox}>
            <Text style={styles.estimateLabel}>Sample 15 km Estimated Fare</Text>
            <Text style={styles.estimateValue}>
              {BRAND_CONFIG.currencySymbol}
              {estimate.estimatedTotalInr}
            </Text>
            <Text style={styles.estimateMeta}>
              Base {BRAND_CONFIG.currencySymbol}
              {estimate.baseFareInr} · Extra distance {BRAND_CONFIG.currencySymbol}
              {estimate.extraDistanceFeeInr}
              {estimate.showroomHandlingFeeInr > 0
                ? ` · Showroom handling ${BRAND_CONFIG.currencySymbol}${estimate.showroomHandlingFeeInr}`
                : ""}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: DESIGN_TOKENS.colors.background },
  container: { padding: 20, gap: 20 },
  brand: { fontSize: 28, fontWeight: "700", color: DESIGN_TOKENS.colors.primary },
  subtitle: { fontSize: 14, color: DESIGN_TOKENS.colors.textSecondary, marginTop: -12 },
  section: { gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: "600", color: DESIGN_TOKENS.colors.textPrimary },
  card: {
    backgroundColor: DESIGN_TOKENS.colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
    borderColor: DESIGN_TOKENS.colors.border,
    gap: 6
  },
  cardSelectedGreen: { borderColor: DESIGN_TOKENS.colors.accent },
  cardSelectedBlue: { borderColor: DESIGN_TOKENS.colors.secondary },
  cardTitle: { fontSize: 16, fontWeight: "700", color: DESIGN_TOKENS.colors.textPrimary },
  cardDesc: { fontSize: 13, lineHeight: 19, color: DESIGN_TOKENS.colors.textSecondary },
  estimateBox: {
    backgroundColor: DESIGN_TOKENS.colors.primary,
    borderRadius: 14,
    padding: 18,
    gap: 4
  },
  estimateLabel: { fontSize: 12, color: "#CBD5E1", textTransform: "uppercase", letterSpacing: 0.6 },
  estimateValue: { fontSize: 28, fontWeight: "700", color: "#FFFFFF" },
  estimateMeta: { fontSize: 12, color: "#94A3B8" }
});
