import React, { useState } from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
  BOOKING_STATUS_LABELS,
  BRAND_CONFIG,
  DESIGN_TOKENS,
  type BookingStatus
} from "@drivepro/shared";

const SHOWROOM_STEPS: BookingStatus[] = [
  "driver_assigned",
  "driver_accepted",
  "driver_on_the_way",
  "driver_arrived",
  "vehicle_collected",
  "trip_started",
  "trip_completed"
];

export default function App() {
  const [isOnline, setIsOnline] = useState(false);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.brand}>{BRAND_CONFIG.appName} Driver</Text>
          <Text style={styles.subtitle}>
            {BRAND_CONFIG.defaultCity} · Driver App (iOS & Android)
          </Text>

          <View style={styles.statusCard}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.cardTitle}>Availability</Text>
                <Text style={styles.cardDesc}>
                  {isOnline
                    ? "Online — Eligible to receive assigned trips"
                    : "Offline — Switch on when ready to drive"}
                </Text>
              </View>
              <Switch
                value={isOnline}
                onValueChange={setIsOnline}
                trackColor={{ false: "#CBD5E1", true: DESIGN_TOKENS.colors.accent }}
              />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Showroom Delivery Lifecycle</Text>
            <Text style={styles.cardDesc}>
              Includes mandatory vehicle photo uploads to Cloudinary at collection & delivery.
            </Text>
            <View style={styles.stepsList}>
              {SHOWROOM_STEPS.map((step, idx) => (
                <Text key={step} style={styles.stepItem}>
                  {idx + 1}. {BOOKING_STATUS_LABELS[step]}
                </Text>
              ))}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: DESIGN_TOKENS.colors.background },
  container: { padding: 20, gap: 16 },
  brand: { fontSize: 28, fontWeight: "700", color: DESIGN_TOKENS.colors.primary },
  subtitle: { fontSize: 14, color: DESIGN_TOKENS.colors.textSecondary, marginTop: -10 },
  statusCard: {
    backgroundColor: DESIGN_TOKENS.colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: DESIGN_TOKENS.colors.border
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  },
  card: {
    backgroundColor: DESIGN_TOKENS.colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: DESIGN_TOKENS.colors.border,
    gap: 8
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: DESIGN_TOKENS.colors.textPrimary },
  cardDesc: { fontSize: 13, color: DESIGN_TOKENS.colors.textSecondary },
  stepsList: { gap: 6, marginTop: 4 },
  stepItem: { fontSize: 13, fontWeight: "500", color: DESIGN_TOKENS.colors.textPrimary }
});
