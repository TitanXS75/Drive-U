import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { BRAND_CONFIG, DESIGN_TOKENS } from "@drivepro/shared";

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        <View style={styles.container}>
          <Text style={styles.badge}>{BRAND_CONFIG.defaultCity}</Text>
          <Text style={styles.title}>{BRAND_CONFIG.appName} Driver</Text>
          <Text style={styles.subtitle}>{BRAND_CONFIG.tagline}</Text>
          <Text style={styles.meta}>Driver App · iOS & Android</Text>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: DESIGN_TOKENS.colors.background
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    gap: 8
  },
  badge: {
    fontSize: 12,
    fontWeight: "600",
    color: DESIGN_TOKENS.colors.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.8
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: DESIGN_TOKENS.colors.primary
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: DESIGN_TOKENS.colors.textSecondary
  },
  meta: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: "500",
    color: DESIGN_TOKENS.colors.textSecondary
  }
});
